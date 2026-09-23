// Bundles the real HistoryPanel into a static page whose fetch is scripted per
// scenario (#215; reused for #224 with a worst-case row scenario). Fixture evidence only: no account, database or storage connection.
const fs = require("fs");
const path = require("path");
const root = "/home3/adnan/repos/SpeechRelay/speechrelay-control";
const esbuild = require(root + "/node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild");
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const source = `import React from 'react';
import {createRoot} from 'react-dom/client';
import {HistoryPanel} from '${root}/src/app/dashboard/history-panel';
import {SiteHeader,SiteFooter,AccountSignedIn} from '${root}/src/design/site-chrome';
import '${root}/src/design/tokens.css';
import '${root}/src/design/base.css';
import styles from '${root}/src/app/dashboard/dashboard.module.css';
const args=new URLSearchParams(location.search);
const storageLive=args.get('storage')!=='off';
const row=(i)=>({session_id:'session-'+i,mode:i%2?'mt_asr':'ts_asr',started_at:new Date(Date.UTC(2026,8,20,9,30-i)).toISOString(),audio_seconds:40+i*7,retention_seconds:2592000});
// The longest values a row can show: a 64-character session id, the largest
// audio figure and every retention label.
const worst=(i)=>({session_id:'x'.repeat(63)+i,mode:i%2?'mt_asr':'ts_asr',started_at:new Date(Date.UTC(2026,11,31,23,59-i)).toISOString(),audio_seconds:99999999,retention_seconds:[604800,2592000,7776000,0][i%4]});
const partial=(reason)=>({status:'partial',inserted:2,reason,retryAfterSeconds:60});
// Each scenario is [initial server result or null for a client load, response to the next GET].
const body=(rows,sync,progress)=>({sessions:rows,sync,sync_progress:progress,next_cursor:null});
const scenarios={
  loading:[null,'hang'],
  'partial-rows':[body([row(1),row(2)],'failed',partial('budget')),body([row(1),row(2),row(3)],'complete',{status:'complete',inserted:1})],
  'partial-empty':[body([],'failed',partial('busy')),body([],'failed',partial('busy'))],
  'retry':[body([row(1)],'failed',partial('retry')),body([row(1)],'failed',partial('retry'))],
  'complete-empty':[body([],'complete',{status:'complete',inserted:0}),body([],'complete',{status:'complete',inserted:0})],
  'legacy-empty':[body([],'complete',undefined),body([],'complete',undefined)],
  'failure':[body([row(1),row(2)],'failed',{status:'failed',inserted:0}),'offline'],
  'expired-auth':[body([row(1)],'failed',partial('budget')),401],
  'storage-off':[body([],'unconfigured',{status:'unconfigured',inserted:0}),'hang'],
  'worst-rows':[body([0,1,2,3].map(worst),'complete',{status:'complete',inserted:0}),'hang'],
};
const [initialBody,next]=scenarios[args.get('scenario')||'partial-rows'];
window.fixtureRequests=[];
let release;window.releaseFetch=()=>release&&release();
window.fetch=async(url,options={})=>{
  window.fixtureRequests.push({url,method:options.method||'GET'});
  if(next==='hang')return new Promise(()=>{});
  // Held until the test releases it, so the in-flight state can be inspected.
  await new Promise((resolve)=>{release=resolve;});
  if(next==='offline')throw new TypeError('Fixture network failure');
  if(next===401)return Response.json({error:{code:'unauthorized'}},{status:401});
  return Response.json(next);
};
const initialHistory=initialBody===null?undefined:{ok:true,sessions:initialBody.sessions,sync:initialBody.sync,syncProgress:initialBody.sync_progress??null,nextCursor:null};
createRoot(document.getElementById('root')).render(<><SiteHeader current="app" account={<AccountSignedIn name="Fixture User" dashboardHref="/dashboard"/>}/><main id="main"><div className={styles.shell}><h1>Sessions</h1><div className={styles.region}><HistoryPanel storageLive={storageLive} initialHistory={initialHistory}/></div></div></main><SiteFooter current="app"/></>);`;
esbuild.buildSync({
  stdin: { contents: source, loader: "tsx", resolveDir: root },
  bundle: true,
  outfile: out + "/fixture.js",
  platform: "browser",
  jsx: "automatic",
  alias: {
    "@": root + "/src",
    "next/navigation": path.join(__dirname, "fixture-navigation.js"),
    "next/link": path.join(__dirname, "fixture-link.jsx"),
  },
  loader: { ".woff2": "file" },
  nodePaths: [root + "/node_modules"],
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "warning",
});
fs.writeFileSync(
  out + "/index.html",
  '<!doctype html><html lang="en" data-mode="ink"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Local session history fixture</title><link rel="stylesheet" href="/fixture.css"><body><div id="root"></div><script src="/fixture.js"></script></body></html>',
);
