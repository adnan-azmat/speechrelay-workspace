// Local component fixture for #291/#292: the real HistoryPanel and
// DeleteSession with a scripted fetch. No account, database or storage.
// Usage: node fixture.cjs <outdir>; serve <outdir> statically.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../../../../speechrelay-control");
const verification = path.resolve(__dirname, "../../2026-09-22/implementation/verification");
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
const scenario=new URLSearchParams(location.search).get('scenario');
const row=(id,day)=>({session_id:id,started_at:'2026-10-0'+day+'T09:15:00Z',audio_seconds:95,retention_seconds:2592000,has_transcript:true,has_audio:true});
const page=(rows,next=null)=>Response.json({sessions:rows,sync:'complete',sync_progress:{status:'complete',inserted:0},next_cursor:next});
const never=()=>new Promise(()=>{});
let reads=0,more=0,release;
window.fixture={calls:[],release:()=>release&&release()};
window.fetch=async(url,init={})=>{
  const method=init.method||'GET';
  window.fixture.calls.push(method+' '+url);
  if(scenario==='hang')return never();
  if(method==='DELETE')return scenario==='race'?new Response(null,{status:204}):never();
  if(String(url).includes('cursor=')){more+=1;return more===1?new Response(null,{status:503}):page([row('older-c',1)]);}
  reads+=1;
  if(scenario==='race'&&reads===2)return new Promise(r=>{release=()=>r(page([row('session-a',3),row('session-b',2)]));});
  return page([row('session-a',3),row('session-b',2)],scenario==='race'?null:'cursor-1');
};
createRoot(document.getElementById('root')).render(<><SiteHeader current="app" account={<AccountSignedIn name="Fixture User" dashboardHref="/dashboard"/>}/><main id="main"><div className={styles.shell}><div className={styles.intro}><h1>Sessions</h1><p>Local component fixture (#291, #292).</p></div><div className={styles.region}><HistoryPanel storageLive/></div></div></main><SiteFooter current="app"/></>);`;
esbuild.buildSync({
  stdin: { contents: source, loader: "tsx", resolveDir: root },
  bundle: true, outfile: out + "/fixture.js", platform: "browser", jsx: "automatic",
  alias: { "@": root + "/src", "next/navigation": verification + "/fixture-navigation.js", "next/link": verification + "/fixture-link.jsx" },
  loader: { ".woff2": "file" }, nodePaths: [root + "/node_modules"],
  define: { "process.env.NODE_ENV": '"production"' }, logLevel: "warning",
});
fs.writeFileSync(out + "/index.html", '<!doctype html><html lang="en" data-mode="ink"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>History fixture</title><link rel="stylesheet" href="/fixture.css"><body><div id="root"></div><script src="/fixture.js"></script></body></html>');
