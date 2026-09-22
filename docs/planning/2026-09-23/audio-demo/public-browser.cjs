const path = require('node:path');
const { chromium, expect } = require(path.resolve(__dirname, '../../../../speechrelay-play/node_modules/@playwright/test'));
(async () => {
 const browser = await chromium.launch();
 try {
  const page = await browser.newPage({viewport:{width:375,height:1000}});
  const outside = [], errors = [];
  page.on('request', r => { if(new URL(r.url()).origin !== 'https://www.speechrelay.online') outside.push(r.url()); });
  page.on('pageerror', e => errors.push(e.message));
  const response = await page.goto('https://www.speechrelay.online/demo-preview');
  expect(response.status()).toBe(200);
  await expect(page.locator('figure')).toHaveCount(3);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex, nofollow');
  expect(await page.locator('audio').evaluateAll(es=>es.every(a=>a.muted&&a.paused&&a.preload==='auto'))).toBe(true);
  for(const id of ['clean','cafe','river']) {
   const fig = page.locator('#'+id+' figure');
   await fig.getByRole('button',{name:'Turn sound on',exact:true}).click();
   await fig.getByRole('button',{name:'Replay example',exact:true}).click();
   await expect.poll(()=>fig.locator('audio').evaluate(a=>!a.paused&&!a.muted&&a.currentTime>2.6)).toBe(true);
   await fig.getByRole('button',{name:'Pause example',exact:true}).click();
   await expect(fig).toHaveAttribute('data-playback','paused');
   await fig.getByRole('button',{name:'Mute example',exact:true}).click();
   expect(await fig.locator('audio').evaluate(a=>a.paused&&a.muted)).toBe(true);
  }
  await page.locator('#clean').scrollIntoViewIfNeeded();
  await page.screenshot({path:path.join(__dirname,'public-mobile.png'),fullPage:true});
  expect(outside).toEqual([]);expect(errors).toEqual([]);
  console.log('PASS: public HTTPS page 200/noindex, all three same-origin clips preload muted and play/pause/replay/mute. No external requests or browser exceptions.');
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
