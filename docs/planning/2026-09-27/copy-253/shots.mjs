// #253: screenshots at 375/768/1440 and a keyboard pass over the changed pages.
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
const require=createRequire('/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json');
const {chromium}=require('@playwright/test');
const [out,...targets]=process.argv.slice(2); // targets: name=url
const browser=await chromium.launch();const report={};
for(const t of targets){const [name,url]=t.split('=');
 for(const width of [375,768,1440]){
  const page=await browser.newPage();await page.setViewportSize({width,height:900});
  const errors=[];page.on('console',m=>m.type()==='error'&&errors.push(m.text()));page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url,{waitUntil:'networkidle'});
  await page.screenshot({path:`${out}/${name}-${width}.png`,fullPage:true});
  const text=await page.evaluate(()=>document.body.innerText);
  const focus=[];for(let i=0;i<14;i++){await page.keyboard.press('Tab');focus.push(await page.evaluate(()=>{const e=document.activeElement;const s=getComputedStyle(e);return `${e.tagName} ${(e.textContent||'').trim().slice(0,40)} outline=${s.outlineStyle}/${s.outlineWidth}`;}));}
  report[`${name}-${width}`]={errors,scrollWidth:await page.evaluate(()=>document.documentElement.scrollWidth),
   eight:text.includes('up to eight speakers'),stale:/two speakers|2 speakers|4-speaker|paid upgrade|four-speaker upgrade/i.test(text),focus};
  await page.close();}}
await browser.close();writeFileSync(`${out}/result.json`,JSON.stringify(report,null,1));
for(const [k,v] of Object.entries(report))console.log(k,'errors',v.errors.length,'sw',v.scrollWidth,'eight',v.eight,'stale',v.stale);
