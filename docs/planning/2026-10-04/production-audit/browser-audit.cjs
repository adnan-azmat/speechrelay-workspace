const {chromium} = require('../../../../speechrelay-play/node_modules/@playwright/test');
const fs = require('node:fs');
const out = '/tmp/sr-audit-screenshots';
fs.mkdirSync(out, {recursive:true});
const targets = [
 ['www-home','http://127.0.0.1:3231/'],
 ['www-pricing','http://127.0.0.1:3231/pricing'],
 ['www-waitlist','http://127.0.0.1:3231/waitlist'],
 ['docs-home','http://127.0.0.1:3232/'],
 ['docs-quickstart','http://127.0.0.1:3232/quickstart'],
 ['docs-errors','http://127.0.0.1:3232/errors'],
 ['play-home','http://127.0.0.1:3233/'],
 ['status-home','http://127.0.0.1:3234/'],
 ['control-settings','http://127.0.0.1:3235/'],
 ['control-history','http://127.0.0.1:3235/?page=history'],
];
(async()=>{
 const browser=await chromium.launch(); const readings=[];
 for(const [name,url] of targets)for(const width of [375,768,1440]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  const page=await context.newPage(); const errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.route('**/*',route=>{
   const request=route.request(); const parsed=new URL(request.url());
   if(parsed.hostname==='127.0.0.1')return route.continue();
   external.push({method:request.method(),path:parsed.pathname});
   if(parsed.pathname==='/api/playground/account')return route.fulfill({json:{signed_in:false}});
   if(parsed.pathname==='/api/playground/status')return route.fulfill({json:{fleet:'down'}});
   if(parsed.pathname==='/api/playground/attempts')return route.fulfill({status:200});
   return route.abort();
  });
  const response=await page.goto(url,{waitUntil:'networkidle'});
  for(const mode of ['paper','ink']){
   await page.evaluate(async mode=>{document.documentElement.dataset.mode=mode;await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));},mode);
   await page.screenshot({path:`${out}/${name}-${width}-${mode}.png`,fullPage:true});
   readings.push({name,width,mode,status:response.status(),overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),main:await page.locator('main').count(),errors:[...errors],external:[...external]});
  }
  await page.keyboard.press('Tab');
  readings.push({name,width,firstFocus:await page.evaluate(()=>({text:document.activeElement.textContent,tag:document.activeElement.tagName,outline:getComputedStyle(document.activeElement).outlineStyle,width:getComputedStyle(document.activeElement).outlineWidth}))});
  const menu=page.getByRole('button',{name:'Menu',exact:true});
  if(await menu.isVisible()){
   await menu.focus();await page.keyboard.press('Enter');
   const opened=await menu.getAttribute('aria-expanded');
   await page.keyboard.press('Escape');
   readings.push({name,width,menu:{opened,closed:await menu.getAttribute('aria-expanded'),focusRestored:await menu.evaluate(e=>e===document.activeElement)}});
  }
  await context.close();
 }
 // Requests are intercepted locally; a response that never arrives should not
 // leave a signup button locked forever.
 const page=await browser.newPage(); await page.clock.install();
 await page.route('https://app.speechrelay.online/api/waitlist',()=>new Promise(()=>{}));
 await page.goto('http://127.0.0.1:3231/waitlist');
 await page.getByLabel('Name',{exact:true}).fill('Audit Fixture');
 await page.getByLabel('Email',{exact:true}).fill('audit@example.invalid');
 await page.locator('button[type=submit]').click();
 await page.clock.fastForward(60_000);
 readings.push({name:'waitlist-hung-response',afterSeconds:60,button:await page.locator('button[type=submit]').innerText(),disabled:await page.locator('button[type=submit]').isDisabled()});
 await page.close();
 const history=await browser.newPage();await history.clock.install();
 await history.goto('http://127.0.0.1:3235/?page=history&scenario=hang');
 await history.clock.fastForward(60_000);
 readings.push({name:'history-hung-response',afterSeconds:60,text:await history.locator('main').innerText()});
 await browser.close();
 fs.writeFileSync(__dirname+'/browser-results.json',JSON.stringify(readings,null,2)+'\n');
 console.log(JSON.stringify({screenshots:targets.length*3*2,overflow:readings.filter(x=>x.overflow).map(x=>[x.name,x.width,x.mode]),errors:readings.filter(x=>x.errors?.length).map(x=>({name:x.name,errors:x.errors})),hangs:readings.slice(-2)},null,2));
})().catch(error=>{console.error(error);process.exit(1)});
