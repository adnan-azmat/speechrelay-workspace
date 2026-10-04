// #299: the audit's recordings fixture (../playground-audit/render-recordings.cjs)
// with download requests passed through to the browser's network, where the
// capture script answers them. node render.cjs <out-dir>
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../../../..');
const control=root+'/speechrelay-control';
const esbuild=require(control+'/node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild');
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const source=`import React from 'react';import {createRoot} from 'react-dom/client';
import {SessionDetail} from '${control}/src/app/dashboard/sessions/[sessionId]/session-detail';
import {HistoryPanel} from '${control}/src/app/dashboard/history-panel';
import {SiteHeader,SiteFooter,AccountSignedIn} from '${control}/src/design/site-chrome';
import '${control}/src/design/tokens.css';import '${control}/src/design/base.css';import styles from '${control}/src/app/dashboard/dashboard.module.css';
const params=new URLSearchParams(location.search);const detail=location.pathname.includes('fixture-session')||params.get('page')==='detail';
const long='Donaudampfschifffahrtsgesellschaftskapitän https://example.invalid/a/very-long-continuous-transcript-token-without-natural-line-breaks-1234567890';
const rows=Array.from({length:4},(_,i)=>({session_id:i===0?'fixture-session':'fixture-'+i,mode:'mt_asr',started_at:'2026-10-04T01:00:00Z',audio_seconds:120,retention_seconds:2592000,has_audio:true,has_transcript:true}));
const session={...rows[0],ended_at:'2026-10-04T01:02:00Z',source:'playground',transcript_status:'stored',turns:params.get('long')?[{speaker:'speaker_0',start_s:1,end_s:10,speech_start_s:0.5,text:long}]:Array.from({length:8},(_,i)=>({speaker:'speaker_'+i,start_s:i*5+61,end_s:i*5+64,speech_start_s:i*5+60,text:'Voice '+(i+1)+' says words kept in the saved recording.'}))};
const realFetch=window.fetch.bind(window);window.fetch=async(url,init)=>String(url).includes('/download')?realFetch(url,init):Response.json({sessions:rows,sync:'complete',sync_progress:{status:'complete',inserted:0},next_cursor:null});
createRoot(document.getElementById('root')).render(<><SiteHeader current='app' account={<AccountSignedIn name='Fixture User' dashboardHref='/dashboard'/>}/><main id='main'><div className={styles.shell}>{detail?<SessionDetail session={session}/>:<><h1>Sessions</h1><HistoryPanel storageLive initialHistory={{ok:true,sessions:rows,sync:'complete',syncProgress:{status:'complete',inserted:0},nextCursor:null}}/></>}</div></main><SiteFooter current='app'/></>);`;
esbuild.buildSync({stdin:{contents:source,loader:'tsx',resolveDir:control},bundle:true,outfile:out+'/fixture.js',platform:'browser',jsx:'automatic',alias:{'@':control+'/src','next/navigation':root+'/docs/planning/2026-09-22/implementation/verification/fixture-navigation.js','next/link':root+'/docs/planning/2026-09-22/implementation/verification/fixture-link.jsx'},loader:{'.woff2':'file'},nodePaths:[control+'/node_modules'],define:{'process.env.NODE_ENV':'"production"'},logLevel:'warning'});
const html='<!doctype html><html lang="en" data-mode="ink"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Recorded session fixture</title><link rel="stylesheet" href="/fixture.css"><body><div id="root"></div><script src="/fixture.js"></script></body></html>';
for(const d of ['', '/dashboard/sessions','/dashboard/sessions/fixture-session']){fs.mkdirSync(out+d,{recursive:true});fs.writeFileSync(out+d+'/index.html',html);}
