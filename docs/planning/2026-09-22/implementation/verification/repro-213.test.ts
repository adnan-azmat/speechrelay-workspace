import { mkdtemp } from 'node:fs/promises';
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
afterEach(()=>{vi.restoreAllMocks();setDbForTests(undefined);delete process.env.PLAYGROUND_ORIGIN;});
async function seed(){
 const {db,client}=await freshDb();
 await db.insert(users).values({id:'fixture-user',email:'fake@example.test'});
 await db.insert(accounts).values({userId:'fixture-user',provider:'google',providerAccountId:'fixture-account',type:'oauth'});
 const [org]=await db.insert(organizations).values({name:'Fixture',slug:'fixture'}).returning();
 await db.insert(memberships).values({userId:'fixture-user',organizationId:org.id,role:'member'});
 const [project]=await db.insert(projects).values({organizationId:org.id,name:'Fixture',slug:'fixture'}).returning();
 await db.insert(sessions).values({sessionToken:'fixture-session',userId:'fixture-user',expires:new Date(Date.now()+60000)});
 const store=new FileKeyStore((await mkdtemp('/tmp/213-store-'))+'/records.json');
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
