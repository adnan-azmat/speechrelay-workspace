import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { freshDb } from '@fixture/db';
import { setDbForTests } from '@/db/client';
import { users, accounts, memberships, organizations, projects, sessions, apiKeys, playgroundGrants, accountDeletions, contentDeletions } from '@/db/schema';
import * as ks from '@/lib/keystore';
import { FileKeyStore } from '@/lib/keystore/file-store';
import { POST as api } from '@/app/api/projects/[projectId]/keys/route';
import { POST as playground } from '@/app/api/playground/token/route';
import { POST as revoke } from '@/app/api/keys/[keyId]/revoke/route';
import { requestAccountDeletion, finalizePendingAccountDeletions } from '@/lib/account-deletion';
// Only this isolated module graph bypasses the closed API gate; no environment entitlement changes.
vi.mock('@/lib/api-access', () => ({apiAccessForPlan: () => true}));
const secrets: string[] = [];
const stores: string[] = [];
afterEach(async()=>{
 const logged = JSON.stringify([console.error, console.warn, console.log].flatMap(fn => vi.isMockFunction(fn) ? fn.mock.calls : []));
 for (const path of stores) {
  const persisted = await readFile(path, 'utf8').catch((error: any) => { if(error.code==='ENOENT')return ''; throw error; });
  for (const secret of secrets) {
   // Boolean assertions avoid printing a generated fixture token on failure.
   expect(persisted.includes(secret)).toBe(false); expect(logged.includes(secret)).toBe(false);
  }
  await rm(path.substring(0,path.lastIndexOf('/')), {recursive:true,force:true});
 }
 secrets.length=0; stores.length=0;
 vi.restoreAllMocks();setDbForTests(undefined);delete process.env.PLAYGROUND_ORIGIN;
});
async function seed(){
 const generate = ks.generateToken;
 vi.spyOn(ks,'generateToken').mockImplementation(() => { const issued=generate(); secrets.push(issued.token,issued.secret); return issued; });
 vi.spyOn(console,'error').mockImplementation(()=>{});
 vi.spyOn(console,'warn').mockImplementation(()=>{});
 vi.spyOn(console,'log').mockImplementation(()=>{});
 const {db,client}=await freshDb();
 await db.insert(users).values({id:'fixture-user',email:'fake@example.test'});
 await db.insert(accounts).values({userId:'fixture-user',provider:'google',providerAccountId:'fixture-account',type:'oauth'});
 const [org]=await db.insert(organizations).values({name:'Fixture',slug:'fixture'}).returning();
 await db.insert(memberships).values({userId:'fixture-user',organizationId:org.id,role:'member'});
 const [project]=await db.insert(projects).values({organizationId:org.id,name:'Fixture',slug:'fixture'}).returning();
 await db.insert(sessions).values({sessionToken:'fixture-session',userId:'fixture-user',expires:new Date(Date.now()+60000)});
 const path=(await mkdtemp('/tmp/213-store-'))+'/records.json'; stores.push(path);
 const store=new FileKeyStore(path);
 vi.spyOn(ks,'getKeyStore').mockResolvedValue(store);
 process.env.PLAYGROUND_ORIGIN='https://play.example.test';
 const req=()=>new Request('https://control.example.test/api',{method:'POST',headers:{origin:'https://control.example.test',cookie:'authjs.session-token=fixture-session','content-type':'application/json'},body:JSON.stringify({label:'fixture'})});
 const issue=()=>api(req(),{params:Promise.resolve({projectId:project.id})});
 const play=()=>playground(new Request('https://control.example.test/api/playground/token',{method:'POST',headers:{origin:'https://play.example.test',cookie:'authjs.session-token=fixture-session'}}));
 return {db,client,store,req,issue,play};
}
it('API store rejects before write: rollback and no credential',async()=>{
 const s=await seed();vi.spyOn(s.store,'put').mockRejectedValue(new Error('fixture failure'));
 expect((await s.issue()).status).toBe(500);expect(await s.db.select().from(apiKeys)).toHaveLength(0);expect(await s.store.list()).toHaveLength(0);await s.client.close();
});
it('API put writes then throws: orphan and repeated requests create distinct orphans',async()=>{
 const s=await seed();const put=s.store.put.bind(s.store);vi.spyOn(s.store,'put').mockImplementation(async r=>{await put(r);throw new Error('fixture ambiguous');});
 for(let i=0;i<2;i++){const r=await s.issue();expect(r.status).toBe(500);expect(await r.json()).not.toHaveProperty('token');}
 expect(await s.db.select().from(apiKeys)).toHaveLength(0);const records=await s.store.list();expect(records).toHaveLength(2);expect(new Set(records.map(r=>r.key_id)).size).toBe(2);expect(records.every(r=>r.revoked_at===null)).toBe(true);await s.client.close();
});
it('transaction callback completed then rollback before COMMIT leaves API orphan',async()=>{
 const s=await seed();const original=s.db.transaction.bind(s.db);
 vi.spyOn(s.db,'transaction').mockImplementation((cb:any)=>original(async tx=>{await cb(tx);throw new Error('fixture pre-COMMIT abort');}) as any);
 expect((await s.issue()).status).toBe(500);expect(await s.db.select().from(apiKeys)).toHaveLength(0);expect(await s.store.list()).toHaveLength(1);await s.client.close();
});
it('playground initial transaction failure prevents put',async()=>{
 const s=await seed();vi.spyOn(s.db,'transaction').mockRejectedValue(new Error('fixture database unavailable'));const put=vi.spyOn(s.store,'put');vi.spyOn(console,'error').mockImplementation(()=>{});
 expect((await s.play()).status).toBe(500);expect(put).not.toHaveBeenCalled();expect(await s.db.select().from(playgroundGrants)).toHaveLength(0);await s.client.close();
});
it('playground ambiguous put retains pending reservation',async()=>{
 const s=await seed();const put=s.store.put.bind(s.store);vi.spyOn(s.store,'put').mockImplementation(async r=>{await put(r);throw new Error('fixture ambiguous');});vi.spyOn(console,'error').mockImplementation(()=>{});
 expect((await s.play()).status).toBe(500);expect((await s.db.select().from(playgroundGrants))[0].state).toBe('pending');expect(await s.store.list()).toHaveLength(1);await s.client.close();
});
it('failed revoke leaves DB unrevoked; repeated successful revoke is safe in file store',async()=>{
 const s=await seed();const response=await s.issue();const {key_id}=await response.json();const call=()=>revoke(s.req(),{params:Promise.resolve({keyId:key_id})});
 const spy=vi.spyOn(s.store,'revoke').mockRejectedValue(new Error('fixture unavailable'));await expect(call()).rejects.toThrow('fixture unavailable');expect((await s.db.select().from(apiKeys))[0].revokedAt).toBeNull();spy.mockRestore();
 await call();await call();expect((await s.store.list())[0].revoked_at).not.toBeNull();await s.client.close();
});
it('deletion marker and revocation can precede playground put, which resurrects key',async()=>{
 const s=await seed();const put=s.store.put.bind(s.store);vi.spyOn(s.store,'put').mockImplementation(async r=>{
  expect((await s.db.select().from(playgroundGrants))[0].state).toBe('pending');
  expect((await requestAccountDeletion('fixture-user',null)).status).toBe('pending');
  expect(await s.db.select().from(accountDeletions)).toHaveLength(1);
  expect((await s.db.select().from(apiKeys))[0].revokedAt).not.toBeNull();
  await put(r);
 });
 expect((await s.play()).status).toBe(201);expect((await s.store.list())[0].revoked_at).toBeNull();expect((await s.db.select().from(apiKeys))[0].revokedAt).not.toBeNull();await s.client.close();
});

it('revoke wrote then threw retains SQL mismatch until retry',async()=>{
 const s=await seed();const {key_id}=await (await s.issue()).json();const original=s.store.revoke.bind(s.store);
 const spy=vi.spyOn(s.store,'revoke').mockImplementation(async (...args)=>{await original(...args);throw new Error('fixture ambiguous revoke');});
 const call=()=>revoke(s.req(),{params:Promise.resolve({keyId:key_id})});
 await expect(call()).rejects.toThrow('fixture ambiguous revoke');expect((await s.store.list())[0].revoked_at).not.toBeNull();expect((await s.db.select().from(apiKeys))[0].revokedAt).toBeNull();
 spy.mockRestore();await call();expect((await s.db.select().from(apiKeys))[0].revokedAt).not.toBeNull();await s.client.close();
});
it('playground activation DB failure leaves pending live projection',async()=>{
 const s=await seed();const original=s.db.update.bind(s.db);vi.spyOn(console,'error').mockImplementation(()=>{});
 vi.spyOn(s.db,'update').mockImplementation((table:any)=>{if(table===playgroundGrants)throw new Error('fixture activation failed');return original(table) as any;});
 expect((await s.play()).status).toBe(500);expect((await s.db.select().from(playgroundGrants))[0].state).toBe('pending');expect((await s.store.list())[0].revoked_at).toBeNull();await s.client.close();
});
it('completed deletion with fixture content completion precedes delayed playground put',async()=>{
 const s=await seed();const put=s.store.put.bind(s.store);vi.spyOn(s.store,'put').mockImplementation(async r=>{
  expect((await requestAccountDeletion('fixture-user',null)).status).toBe('pending');
  // This substitutes successful content cleanup only, not key-store or deletion logic.
  await s.db.update(contentDeletions).set({completedAt:new Date()});
  expect((await finalizePendingAccountDeletions()).finalized).toBe(1);
  expect(await s.db.select().from(users)).toHaveLength(0);
  await put(r);
 });
 expect((await s.play()).status).toBe(201);expect((await s.store.list())[0].revoked_at).toBeNull();expect(await s.db.select().from(apiKeys)).toHaveLength(0);await s.client.close();
});

// Intercept the actual simple-query COMMIT wire message, not the callback.
function commitFault(client: any, mode: 'reject' | 'lost') {
 const raw = client.execProtocolRaw.bind(client);
 let commits = 0;
 vi.spyOn(client, 'execProtocolRaw').mockImplementation(async (message: any, options: any) => {
  if (message[0] === 81 && Buffer.from(message).subarray(5).toString() === 'COMMIT\0') {
   commits++;
   if (mode === 'lost') await raw(message, options);
   else {
    const sql = Buffer.from('ROLLBACK\0'); const rollback = Buffer.alloc(5 + sql.length);
    rollback[0] = 81; rollback.writeInt32BE(4 + sql.length, 1); sql.copy(rollback, 5);
    await raw(rollback, options);
   }
   throw new Error('fixture COMMIT acknowledgement unavailable');
  }
  return raw(message, options);
 });
 return () => commits;
}
for (const mode of ['reject', 'lost'] as const) {
 it(`API actual COMMIT ${mode}: no token, durable ownership differs`, async () => {
  const s = await seed(); const count = commitFault(s.client, mode);
  const response = await s.issue();
  expect(response.status).toBe(500); expect(await response.json()).not.toHaveProperty('token');
  expect(count()).toBe(1);
  expect(await s.db.select().from(apiKeys)).toHaveLength(mode === 'lost' ? 1 : 0);
  expect((await s.store.list())[0].revoked_at).toBeNull(); await s.client.close();
 });
 it(`playground initial COMMIT ${mode}: no external publication`, async () => {
  const s = await seed(); const put = vi.spyOn(s.store, 'put');
  const count = commitFault(s.client, mode); vi.spyOn(console, 'error').mockImplementation(() => {});
  expect((await s.play()).status).toBe(500); expect(count()).toBe(1); expect(put).not.toHaveBeenCalled();
  expect(await s.db.select().from(playgroundGrants)).toHaveLength(mode === 'lost' ? 1 : 0);
  await s.client.close();
 });
}
it('SQL failure after revoke leaves denied credential and retry repairs ownership', async () => {
 const s = await seed(); const {key_id} = await (await s.issue()).json();
 const update = s.db.update.bind(s.db);
 const fault = vi.spyOn(s.db, 'update').mockImplementation((table: any) => {
  if (table === apiKeys) throw new Error('fixture revoke SQL unavailable'); return update(table) as any;
 });
 const call = () => revoke(s.req(), {params: Promise.resolve({keyId:key_id})});
 await expect(call()).rejects.toThrow(); expect((await s.store.list())[0].revoked_at).not.toBeNull();
 expect((await s.db.select().from(apiKeys))[0].revokedAt).toBeNull(); fault.mockRestore(); await call();
 expect((await s.db.select().from(apiKeys))[0].revokedAt).not.toBeNull(); await s.client.close();
});
it('discarding a successful HTTP response does not undo SQL or projection', async () => {
 const s = await seed(); const response = await s.issue(); expect(response.status).toBe(201);
 await response.body?.cancel(); expect(await s.db.select().from(apiKeys)).toHaveLength(1);
 expect((await s.store.list())[0].revoked_at).toBeNull(); await s.client.close();
});
