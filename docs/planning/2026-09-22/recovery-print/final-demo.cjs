const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium,expect}=require(path.resolve(__dirname,'../../../../speechrelay-play/node_modules/@playwright/test'));
(async()=>{const b=await chromium.launch();const rows=[];try{
 const p=await b.newPage({reducedMotion:'reduce'});await p.goto('http://127.0.0.1:3250/');const f=p.locator('figure[data-playback]');await f.scrollIntoViewIfNeeded();await expect(f).toHaveAttribute('data-playback','static');await p.emulateMedia({reducedMotion:'no-preference'});await expect(f).toHaveAttribute('data-playback','running');await p.emulateMedia({reducedMotion:'reduce'});await expect(f).toHaveAttribute('data-playback','static');await p.emulateMedia({reducedMotion:'no-preference'});await expect(f).toHaveAttribute('data-playback','running');rows.push({preferenceChanges:'reduce -> motion -> reduce -> motion passed'});await p.close();
 for(const width of [375,768,1440]){
  const page=await b.newPage({viewport:{width,height:950}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/**',route=>{const url=route.request().url();const body=url.endsWith('/account')?{signed_in:false}:url.endsWith('/status')?{available:false}:{};return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)})});
  await page.goto('http://127.0.0.1:3253/');const figure=page.locator('figure[data-playback]');await figure.scrollIntoViewIfNeeded();await expect(figure).toHaveAttribute('data-playback','running');await page.evaluate(()=>document.fonts.ready);
  assert.equal(await figure.locator('[data-speaker=noor]').count(),0);assert.equal(await figure.locator('[data-turn]').count(),6);
  await page.waitForTimeout(6000);await figure.getByRole('button',{name:'Pause example'}).focus();await page.keyboard.press('Enter');await expect(figure).toHaveAttribute('data-playback','paused');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:path.join(__dirname,`play-demo-${width}.png`),fullPage:true});
  await page.keyboard.press('Enter');await expect(figure).toHaveAttribute('data-playback','complete',{timeout:15000});assert.equal(errors.length,0);rows.push({width,twoSpeakers:true,paused:true,resumedComplete:true,noOverflow:true,errors,api:'unconfigured local build; API requests intercepted if made; no worker call'});await page.close();
 }
 fs.writeFileSync(path.join(__dirname,'final-demo.json'),JSON.stringify(rows,null,2)+'\n');console.log('PASS final preference changes and playground variants');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
