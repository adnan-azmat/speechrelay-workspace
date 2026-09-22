const fs = require('fs');
const path = require('path');
const root='/home3/adnan/repos/SpeechRelay/speechrelay-control';
const esbuild=require(root+'/node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild');
const out='/tmp/speechrelay-astra-20260922/control-fixture';fs.mkdirSync(out,{recursive:true});
const source=`import React from 'react';
import {createRoot} from 'react-dom/client';
import {RetentionPanel} from '${root}/src/app/dashboard/retention-panel';
import {ErasurePanel} from '${root}/src/app/dashboard/settings/erasure-panel';
import {AccountDeletionPanel} from '${root}/src/app/dashboard/settings/account-deletion-panel';
import {SiteHeader,SiteFooter,AccountSignedIn} from '${root}/src/design/site-chrome';
import '${root}/src/design/tokens.css';
import '${root}/src/design/base.css';
import styles from '${root}/src/app/dashboard/dashboard.module.css';
const args=new URLSearchParams(location.search);const storageLive=args.get('storage')==='on';
window.fixtureRequests=[];
const settings={playground_retention_seconds:0,projects:[{project_id:'fixture-project',retention_seconds:0}]};
window.fetch=async(url,options={})=>{
 const method=options.method||'GET';window.fixtureRequests.push({url,method});
 const scenario=args.get('scenario')||'lost';
 if(method!=='GET'){
  if(scenario==='401')return Response.json({error:'unauthorized'},{status:401});
  if(scenario==='blocked')return Response.json({error:{code:'organization_members'}},{status:409});
  if(url.includes('retention'))settings.playground_retention_seconds=604800;
  if(scenario==='hang')return new Promise(()=>{});
  throw new TypeError('Fixture response lost after simulated commit');
 }
 if(scenario==='readback-failed')throw new TypeError('Fixture readback unavailable');
 if(url.includes('retention'))return Response.json(settings);
 if(url.includes('content-erasure'))return Response.json({status:scenario==='pending'?'pending':'complete'});
 throw new Error('Unexpected fixture request');
};
createRoot(document.getElementById('root')).render(<><SiteHeader current="app" account={<AccountSignedIn name="Fixture User" dashboardHref="/dashboard"/>}/><main id="main"><div className={styles.shell}><div className={styles.intro}><h1>Settings</h1><p>Local component fixture — no account or storage connection.</p></div><div className={styles.region}><RetentionPanel storageLive={storageLive} projects={[{id:'fixture-project',name:'Example organization, Evaluation'}]} initialSettings={structuredClone(settings)}/></div><div className={styles.region}><ErasurePanel storageLive={storageLive}/></div><div className={styles.region}><AccountDeletionPanel/></div></div></main><SiteFooter current="app"/></>);`;
esbuild.buildSync({stdin:{contents:source,loader:'tsx',resolveDir:root},bundle:true,outfile:out+'/fixture.js',platform:'browser',jsx:'automatic',alias:{'@':root+'/src','next/navigation':path.join(__dirname,'fixture-navigation.js'),'next/link':path.join(__dirname,'fixture-link.jsx')},loader:{'.woff2':'file'},nodePaths:[root+'/node_modules'],define:{'process.env.NODE_ENV':'"production"'},logLevel:'warning'});
fs.writeFileSync(out+'/index.html','<!doctype html><html lang="en" data-mode="ink"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Local settings fixture</title><link rel="stylesheet" href="/fixture.css"><body><div id="root"></div><script src="/fixture.js"></script></body></html>');
