import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
const require=createRequire('/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json');
const {chromium}=require('@playwright/test');
const [out,wav]=process.argv.slice(2);
const browser=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required',`--use-file-for-fake-audio-capture=${wav}%noloop`]});
const context=await browser.newContext({storageState:`${homedir()}/.cache/speechrelay-live/exempt-state.json`,viewport:{width:1440,height:900}});
await context.addInitScript(()=>{
 const Native=window.WebSocket;window.__events=[];window.__close=null;
 window.WebSocket=class extends Native{constructor(u,p){super(u,p);if(![].concat(p??[]).includes('dicon.v1'))return;
 this.addEventListener('message',e=>{if(typeof e.data==='string')window.__events.push({at:performance.now(),event:JSON.parse(e.data)});});
 this.addEventListener('close',e=>{window.__close={code:e.code,reason:e.reason};});}};
});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
try {
 await page.goto('https://play.speechrelay.online/',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start microphone'}).focus();
 const keyboardFocus=await page.getByRole('button',{name:'Start microphone'}).evaluate(e=>document.activeElement===e);
 await page.keyboard.press('Enter');
 await page.waitForFunction(()=>window.__events.some(x=>x.event.type==='session.accepted'),null,{timeout:90000});
 await page.waitForTimeout(125000);
 await page.screenshot({path:`${out}/streaming-1440.png`,fullPage:true});
 await page.getByRole('button',{name:/Finish session/}).click();
 await page.waitForFunction(()=>window.__events.some(x=>['session.completed','error'].includes(x.event.type)),null,{timeout:120000});
 await page.waitForTimeout(1500);
 const events=await page.evaluate(()=>window.__events);
 const finals=events.filter(x=>x.event.type==='transcript.final');
 const result={status:'failed',keyboardFocus,pageErrors:errors,completed:events.find(x=>x.event.type==='session.completed')?.event,errors:events.filter(x=>x.event.type==='error').map(x=>x.event),finals:finals.length,speakers:[...new Set(finals.map(x=>x.event.speaker))],close:await page.evaluate(()=>window.__close)};
 for(const width of [1440,768,375]){await page.setViewportSize({width,height:900});await page.screenshot({path:`${out}/completed-${width}.png`,fullPage:true});}
 writeFileSync(`${out}/ui-events.json`,JSON.stringify(events,null,2));
 writeFileSync(`${out}/ui-text.txt`,await page.locator('main').innerText());
 if(result.completed&&finals.length&&result.errors.length===0&&errors.length===0&&keyboardFocus&&result.speakers.length>=2)result.status='passed';
 writeFileSync(`${out}/ui-result.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 if(result.status!=='passed')process.exitCode=1;
}catch(e){await page.screenshot({path:`${out}/failure.png`,fullPage:true});console.error(e.message);process.exitCode=1;}
finally{await browser.close();}
