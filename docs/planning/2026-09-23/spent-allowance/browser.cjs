// Fixture evidence for #226: the playground's account line at 0 and 59 seconds
// left, served by a local production build with a routed account answer. Not
// a live-account check.
const path=require('node:path'),fs=require('node:fs');
const {chromium,expect}=require(path.resolve(__dirname,'../../../../speechrelay-play/node_modules/@playwright/test'));
const detail="This account's free playground allowance is used up. Signing in again will not add more.";
(async()=>{const browser=await chromium.launch();const rows=[];try{
for(const [state,seconds] of [['spent',0],['near-empty',59]])for(const width of [375,768,1440]){
 const p=await browser.newPage({viewport:{width,height:900}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://app.fixture.test/**',r=>r.request().url().includes('/api/playground/account')?r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'http://127.0.0.1:3251','access-control-allow-credentials':'true'},body:JSON.stringify({signed_in:true,name:'Fixture',provider:'github',remaining_seconds:seconds})}):r.fulfill({status:503,headers:{'access-control-allow-origin':'http://127.0.0.1:3251','access-control-allow-credentials':'true'},body:'{}'}));
 await p.route('https://worker.fixture.test/**',r=>r.abort());
 await p.goto('http://127.0.0.1:3251/');
 const start=p.getByRole('button',{name:'Start microphone'});
 if(state==='spent'){
  await expect(p.getByText(detail).first()).toBeVisible();
  await expect(start).toHaveCount(0);
  await expect(p.getByRole('status').filter({hasText:detail})).toHaveCount(1);
 }else{
  await expect(p.getByText('less than a minute of free playground time left')).toBeVisible();
  await expect(start).toBeVisible();
 }
 await expect(p.locator('main').getByRole('link',{name:/sign in/i})).toHaveCount(0);
 // Keyboard: tab through the page and record what takes focus, with a visible outline.
 const focus=[];for(let i=0;i<12;i++){await p.keyboard.press('Tab');const f=await p.evaluate(()=>{const e=document.activeElement;return e&&e!==document.body?{t:(e.innerText||e.getAttribute('aria-label')||e.tagName).trim().slice(0,40),o:getComputedStyle(e).outlineStyle}:null});if(f)focus.push(f)}
 expect(focus.every(f=>f.o!=='none')).toBe(true);
 if(state==='near-empty')expect(focus.some(f=>f.t==='Start microphone')).toBe(true);
 else expect(focus.some(f=>f.t==='Start microphone')).toBe(false);
 expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 if(await start.count())await start.focus();else{await p.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)})}
 await p.screenshot({path:path.join(__dirname,`${state}-${width}.png`)});
 expect(errors).toEqual([]);rows.push({state,width,focus:focus.map(f=>f.t)});await p.close();
}
fs.writeFileSync(path.join(__dirname,'browser.json'),JSON.stringify(rows,null,2));console.log('PASS');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
