import { afterEach, expect, it, vi } from 'vitest';
import { freshDb } from '@fixture/db';
import { accounts, users, playgroundGrants, storedSessions, contentSweepState } from '@/db/schema';
import { syncSessionsForUser } from '@/lib/session-sync';
import { runRetentionSweep } from '@/lib/retention-sweep';
const NOW = new Date('2026-09-22T00:00:00Z');
afterEach(() => vi.restoreAllMocks());
async function seed(keys = ['a']) {
 const {db, client} = await freshDb();
 await db.insert(users).values({id:'u',email:'u@example.test'});
 await db.insert(accounts).values({userId:'u',type:'oauth',provider:'github',providerAccountId:'u'});
 await db.insert(playgroundGrants).values(keys.map(keyId => ({keyId,provider:'github',providerAccountId:'u',grantedAt:NOW})));
 return {db,client};
}
function store(ids: string[]) {
 const calls: string[] = []; const reads: string[] = [];
 return { calls, reads, ids,
 async listSessionDirectories(prefix: string, limit?: number) {calls.push(prefix); return prefix==='content/v1/7d/a/' ? ids.slice(0,limit).map(sessionId=>({sessionId,blobPrefix:`${prefix}${sessionId}/`})) : [];},
 async readText(name: string) {reads.push(name); const id=name.split('/').at(-2); return name.endsWith('manifest.json') ? JSON.stringify({session_id:id,surface:'playground',project_id:null,key_id:'a',mode:'transcribe',started_utc:NOW.toISOString(),ended_utc:NOW.toISOString(),audio_seconds:1,retention_seconds:604800}) : '{}';},
 async listBlobNames(){return [];}, async deleteBlob(){}, async signReadUrl(){return '';}
 };
}
it('actual sync: 500 known directories permanently hide directory 501', async()=>{
 const {db,client}=await seed(); const ids=Array.from({length:501},(_,i)=>`s${i}`); const blob=store(ids);
 await db.insert(storedSessions).values(ids.slice(0,500).map(sessionId=>({sessionId,surface:'playground',keyId:'a',provider:'github',providerAccountId:'u',mode:'transcribe',startedAt:NOW,endedAt:NOW,retentionSeconds:604800,expiresAt:new Date(NOW.valueOf()+604800000)})));
 expect(await syncSessionsForUser('u',blob)).toEqual({status:'complete',inserted:0});
 expect(await syncSessionsForUser('u',blob)).toEqual({status:'complete',inserted:0});
 expect(blob.reads).toHaveLength(0); expect(await db.select().from(storedSessions)).toHaveLength(500); await client.close();
});
it('actual sync: 30 unknown reports complete at 25; late content after completion is discovered on wrap',async()=>{
 const {db,client}=await seed(); const blob=store(Array.from({length:30},(_,i)=>`s${i}`));
 expect(await syncSessionsForUser('u',blob)).toEqual({status:'complete',inserted:25});
 expect(await db.select().from(storedSessions)).toHaveLength(25);
 expect(await syncSessionsForUser('u',blob)).toEqual({status:'complete',inserted:5});
 blob.ids.push('late'); expect(await syncSessionsForUser('u',blob)).toEqual({status:'complete',inserted:1}); await client.close();
});
it('actual sync: 25 malformed candidates starve the valid 26th across requests',async()=>{
 const {db,client}=await seed(); const blob=store(Array.from({length:26},(_,i)=>`s${i}`)); const original=blob.readText;
 blob.readText=async name=>name.includes('/s25/')?original(name):'invalid';
 expect(await syncSessionsForUser('u',blob)).toEqual({status:'complete',inserted:0});
 expect(await syncSessionsForUser('u',blob)).toEqual({status:'complete',inserted:0});
 expect(await db.select().from(storedSessions)).toHaveLength(0); expect(blob.reads).toHaveLength(0); await client.close();
});
it('actual sweep: failed middle owner b is excluded on the following pass',async()=>{
 vi.spyOn(Date,'now').mockReturnValue(NOW.valueOf()); const {db,client}=await seed(['a','b','c']); const blob=store([]);
 blob.listSessionDirectories=async prefix=>{blob.calls.push(prefix); if(prefix.includes('/b/'))throw new Error('fixture');return [];};
 expect((await runRetentionSweep(blob,NOW)).errors).toBe(1);
 expect((await db.select().from(contentSweepState))[0].ownerCursor).toBe('playground:b');
 blob.calls.length=0; await runRetentionSweep(blob,NOW); expect(blob.calls.some(p=>p.includes('/b/'))).toBe(false); expect(blob.calls.some(p=>p.includes('/c/'))).toBe(true); await client.close();
});
it('actual sweep: deadline crossed during listing does not stop reads inside owner',async()=>{
 const clock=vi.spyOn(Date,'now').mockReturnValue(NOW.valueOf()); const {client}=await seed(); const blob=store([]); let limits: unknown[]=[];
 blob.listSessionDirectories=async (prefix,limit)=>{limits.push(limit); clock.mockReturnValue(NOW.valueOf()+50001);return ['x','y'].map(sessionId=>({sessionId,blobPrefix:`${prefix}${sessionId}/`}));};
 await runRetentionSweep(blob,NOW); expect(limits).toEqual([undefined]); expect(blob.reads).toHaveLength(2); await client.close();
});

it('proposed additive DDL executes over the actual populated old schema and rejects an invalid empty-page index',async()=>{
 const {db,client}=await seed();
 const {readFile}=await import('node:fs/promises');
 const design=await readFile('/home3/adnan/repos/SpeechRelay/speechrelay-control/docs/designs/history-continuation.md','utf8');
 const ddl=design.match(/```sql\n([\s\S]*?)```/)![1];
 await client.exec(ddl);
 expect(await db.select().from(playgroundGrants)).toHaveLength(1);
 await expect(client.query(`INSERT INTO content_scan_progress (purpose,storage_identity,owner_kind,owner_id,tier,page_index) VALUES ('history',$1,'playground','a','7d',1)`,['0'.repeat(64)])).rejects.toThrow();
 await client.close();
});
