const path=require('node:path'), fs=require('node:fs');
const {chromium,expect}=require(path.resolve(__dirname,'../../../../speechrelay-play/node_modules/@playwright/test'));
const cues=require(path.resolve(__dirname,'../../../../speechrelay-www/src/design/transcript-cues.json'));
const variant=process.argv[2]||'marketing',base=process.argv[3]||'http://127.0.0.1:3250';
(async()=>{const browser=await chromium.launch();const rows=[];try{
for(const width of [375,768,1440])for(const mode of ['paper','ink']){
 const p=await browser.newPage({viewport:{width,height:1050}});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base);const fig=p.getByRole('figure',{name:'Illustrative conversation with synthetic voices'}),audio=fig.locator('audio');await expect(fig).toHaveAttribute('data-ready','true');await p.evaluate(mode=>document.documentElement.dataset.mode=mode,mode);await fig.scrollIntoViewIfNeeded();
 expect(await audio.evaluate(a=>a.muted&&a.paused&&a.preload==='auto')).toBe(true);
 expect(await fig.innerText()).not.toMatch(/Together|Speech to text|Free playground:/);
 expect(await fig.locator('[data-speaker]').evaluateAll(es=>[...new Set(es.map(e=>e.dataset.speaker))])).toEqual(variant==='marketing'?['mara','jon','noor']:['mara','jon']);
 await fig.getByRole('button',{name:'Turn sound on',exact:true}).click();await fig.getByRole('button',{name:'Replay example',exact:true}).click();await expect.poll(()=>audio.evaluate(a=>!a.paused&&!a.muted&&a.currentTime>0.15)).toBe(true);
 const pause=fig.getByRole('button',{name:'Pause example',exact:true});await pause.focus();await p.keyboard.press('Enter');const stopped=await audio.evaluate(a=>a.currentTime);await p.waitForTimeout(180);expect(await audio.evaluate(a=>a.currentTime)).toBeCloseTo(stopped,2);await expect(fig.getByRole('button',{name:'Play example',exact:true})).toBeFocused();expect(await fig.getByRole('button',{name:'Play example',exact:true}).evaluate(e=>getComputedStyle(e).outlineStyle)).toBe('solid');await p.keyboard.press('Enter');
 for(const [time,speakers] of [[2.75,['cafe']],[3.55,['cafe','river']],[4.75,['river']]]){
  await expect.poll(()=>audio.evaluate(a=>a.currentTime),{intervals:[25]}).toBeGreaterThan(time);
  const sample=await fig.evaluate(el=>({time:el.querySelector('audio').currentTime,visible:[...el.querySelectorAll('[data-turn] p span')].map(e=>getComputedStyle(e).opacity==='1'),speaking:[...el.querySelectorAll('[data-speaking=true]')].map(e=>e.dataset.turn)}));
  expect(sample.speaking).toEqual(speakers);
  cues[variant].turns.flatMap(t=>t.words).forEach((at,i)=>{if(Math.abs(sample.time-at)>0.12)expect(sample.visible[i]).toBe(sample.time>=at)});
  if(time===3.55)await fig.screenshot({path:path.join(__dirname,`${variant}-${mode}-${width}.png`)});
 }
 await expect(fig).toHaveAttribute('data-playback','complete');await fig.screenshot({path:path.join(__dirname,`${variant}-${mode}-${width}-complete.png`)});await fig.getByRole('button',{name:'Replay example',exact:true}).click();await expect.poll(()=>audio.evaluate(a=>a.currentTime)).toBeLessThan(1);await fig.getByRole('button',{name:'Mute example',exact:true}).click();expect(await audio.evaluate(a=>a.muted&&a.paused)).toBe(true);
 expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);rows.push({width,mode,mediaClock:true,staggeredOverlap:true,keyboard:true,controls:true});await p.close();
}
for(const options of [{reducedMotion:'reduce'},{javaScriptEnabled:false}]){
 const p=await browser.newPage(options);await p.goto(base);const fig=p.getByRole('figure',{name:'Illustrative conversation with synthetic voices'});expect(await fig.locator('[data-turn] p span').evaluateAll(es=>es.every(e=>getComputedStyle(e).opacity==='1'))).toBe(true);await p.emulateMedia({media:'print'});expect(await fig.locator('[data-turn] p span').evaluateAll(es=>es.every(e=>getComputedStyle(e).opacity==='1'))).toBe(true);await p.close();
}
fs.writeFileSync(path.join(__dirname,`${variant}-browser.json`),JSON.stringify({base,rows,reducedMotion:true,nojs:true,print:true},null,2)+'\n');console.log('PASS',variant,'three widths/paper+ink; staggered significant overlap/media clock; controls/keyboard; reduced motion/no-JS/print');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
