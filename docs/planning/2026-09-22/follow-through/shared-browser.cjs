const {chromium,expect}=require('../../../../speechrelay-play/node_modules/@playwright/test');
const fs=require('node:fs');const path=require('node:path');
(async()=>{const browser=await chromium.launch();const results=[];
try {
 for(const width of [375,768,1440])for(const javascript of [true,false]){
  const p=await browser.newPage({viewport:{width,height:950},javaScriptEnabled:javascript,reducedMotion:'reduce'});
  await p.goto('http://127.0.0.1:3240/',{waitUntil:'networkidle'});
  const fig=p.locator('figure').filter({has:p.getByText('Conversation transcript',{exact:true})});
  await expect(fig.locator('[data-turn]')).toHaveCount(6);
  const texts=await fig.locator('[data-turn] p').allTextContents();expect(new Set(texts).size).toBe(6);
  expect((await fig.ariaSnapshot()).match(/Can we move the interview to Thursday\?/g)).toHaveLength(1);
  await expect(fig.getByText('Speaking at the same time',{exact:true})).toBeVisible();
  await expect(fig.getByText('Noor',{exact:true})).toBeVisible();
  expect(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
  await fig.scrollIntoViewIfNeeded();await p.screenshot({path:path.join(__dirname,`conversation-paper-${width}-${javascript?'js':'nojs'}.png`)});
  if(javascript){await p.evaluate(()=>document.documentElement.setAttribute('data-mode','ink'));await p.screenshot({path:path.join(__dirname,`conversation-ink-${width}.png`)});}
  expect(await fig.locator('a,button,input,[tabindex]').count()).toBe(0);
  results.push({width,javascript,turns:texts.length,accessibleOnce:true,noOverflow:true,controls:0});await p.close();
 }
 for(const route of ['privacy','terms','dpa']){
  const baseline=await browser.newPage();await baseline.goto('https://www.speechrelay.online/'+route,{waitUntil:'networkidle'});
  const original=await baseline.locator('article').innerText();await baseline.close();
  for(const width of [375,768,1440]){
   const p=await browser.newPage({viewport:{width,height:950},reducedMotion:'reduce'});await p.goto('http://127.0.0.1:3240/'+route,{waitUntil:'networkidle'});
   expect(await p.locator('article').innerText()).toBe(original);
   await p.screenshot({path:path.join(__dirname,`${route}-screen-${width}.png`),fullPage:true});
   const title=await p.locator('h1').innerText();await p.emulateMedia({media:'print'});
   await expect(p.locator('h1')).toBeVisible();await expect(p.getByText('Effective date: 2026-09-01.',{exact:true})).toBeVisible();
   await expect(p.locator('[data-site-chrome]')).toHaveCount(2);
   expect(await p.locator('[data-site-chrome]').evaluateAll(es=>es.every(e=>getComputedStyle(e).display==='none'))).toBe(true);
   expect(await p.locator('h1').count()).toBe(1);expect(await p.getByText('Effective date: 2026-09-01.',{exact:true}).count()).toBe(1);
   expect(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
   await p.screenshot({path:path.join(__dirname,`${route}-print-${width}.png`),fullPage:true});
   if(width===1440)await p.pdf({path:path.join(__dirname,`${route}.pdf`),format:'A4',printBackground:true});
   results.push({route,width,title,dateVisible:true,chromeHidden:true,legalTextUnchanged:true,noOverflow:true});await p.close();
  }
 }
 fs.writeFileSync(path.join(__dirname,'shared-browser-results.json'),JSON.stringify(results,null,2));
 console.log('PASS: authored conversation/no-JS/ink, legal print identity, unchanged public legal text and PDFs');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
