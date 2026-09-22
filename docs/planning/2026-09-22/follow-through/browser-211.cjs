const {chromium,expect}=require('../../../../speechrelay-play/node_modules/@playwright/test');
const fs=require('node:fs');const path=require('node:path');
const out=__dirname; const results=[];
async function focus(link){await link.focus();await link.page().keyboard.press('Tab');await link.page().keyboard.press('Shift+Tab');await expect(link).toBeFocused();return link.evaluate(e=>({outline:getComputedStyle(e).outlineStyle,width:getComputedStyle(e).outlineWidth}));}
(async()=>{
 const browser=await chromium.launch();
 try {
 for(const width of [375,768,1440]){
  const context=await browser.newContext({viewport:{width,height:950},reducedMotion:'reduce'});
  const blocked=[];await context.route('**/*',r=>['GET','HEAD'].includes(r.request().method())?r.continue():(blocked.push(new URL(r.request().url()).pathname),r.abort()));
  const p=await context.newPage();
  for(const route of ['/','/quickstart','/limits','/pricing','/streaming','/errors','/retention']){
   const response=await p.goto('https://docs.speechrelay.online'+route,{waitUntil:'networkidle'});
   expect(response.status()).toBe(200);
   const row={site:'docs',route,width,url:p.url(),status:response.status()};
   row.overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);expect(row.overflow).toBe(false);
   row.current=await p.getByRole('navigation',{name:'Documentation',exact:true}).locator('[aria-current=page]').getAttribute('href');expect(row.current).toBe(route);
   await p.screenshot({path:path.join(out,`docs-${route.slice(1)||'home'}-${width}.png`),fullPage:true});
   if(['/quickstart','/limits','/pricing'].includes(route)){
    const link=p.locator('article a[href*="/waitlist"]').first();row.waitlistFocus=await focus(link);
    await link.press('Enter');await p.waitForURL(/www\.speechrelay\.online\/waitlist/);await p.waitForLoadState('networkidle');
    row.waitlistURL=p.url();row.waitlistStatus=(await context.request.get(p.url())).status();expect(row.waitlistStatus).toBe(200);
    await p.goto('https://docs.speechrelay.online'+route,{waitUntil:'networkidle'});
   }
   const pager=p.getByRole('navigation',{name:'Documentation pages',exact:true});
   row.pager=await pager.locator('a').evaluateAll(es=>es.map(e=>({rel:e.rel,href:e.getAttribute('href')})));
   if(route==='/'){
    expect(row.pager.some(x=>x.rel==='prev')).toBe(false);
    const topics=p.locator('article ul a[href^="/"]');row.topicLinks=await topics.evaluateAll(es=>es.map(e=>e.getAttribute('href')));
    for(let i=0;i<await topics.count();i++){await focus(topics.nth(i));}
    const target=topics.filter({hasText:'Streaming'}).first();await target.press('Enter');await p.waitForURL('**/streaming');row.topicActivation=true;
   }
   if(route==='/retention')expect(row.pager.some(x=>x.rel==='next')).toBe(false);
   if(route==='/streaming'){
    const nav=p.getByRole('navigation',{name:'Documentation',exact:true});if(width<768)await nav.locator('summary').press('Enter');
    const links=nav.getByRole('link');await expect(links).toHaveCount(11);await links.first().focus();
    for(let i=0;i<11;i++){await expect(links.nth(i)).toBeFocused();if(i<10)await p.keyboard.press('Tab');}row.allTopicsTabbed=true;
    if(width<768)await nav.locator('summary').press('Enter');
    const target=p.getByRole('navigation',{name:'On this page'}).getByRole('link',{name:'Message fields',exact:true});row.anchorFocus=await focus(target);await target.press('Enter');
    await expect(p.locator('#message-fields')).toBeFocused();expect(new URL(p.url()).hash).toBe('#message-fields');
    row.fragment={hash:new URL(p.url()).hash,top:await p.locator('#message-fields').evaluate(e=>e.getBoundingClientRect().top)};
    await p.screenshot({path:path.join(out,`docs-fragment-${width}.png`)});
   }
   if(route==='/errors'){
    row.crossReferences=[];
    const links=await p.locator('article a[href^="https://"]').evaluateAll(es=>es.map(e=>e.getAttribute('href')));
    for(const href of [...new Set(links)]){
     const anchor=p.locator(`article a[href="${href}"]`).first();await focus(anchor);await anchor.press('Enter');await p.waitForLoadState('networkidle');
     row.crossReferences.push({href,finalURL:p.url(),status:(await context.request.get(p.url())).status()});await p.goto('https://docs.speechrelay.online/errors',{waitUntil:'networkidle'});
    }
   }
   if(route==='/quickstart'){
    const figure=p.locator('figure').first();await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.fixtureCopied=text}}}));
    await figure.getByRole('button',{name:'Copy',exact:true}).press('Enter');await expect(figure.getByRole('status')).toContainText('Copied');
    expect(await p.evaluate(()=>window.fixtureCopied)).toBe(await figure.locator('code').innerText());row.clipboard='stub exact bytes';
    await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined}));await figure.getByRole('button',{name:'Copy',exact:true}).press('Enter');await expect(figure.getByRole('status')).toContainText('select');row.clipboardFallback=true;
   }
   results.push(row);fs.writeFileSync(path.join(out,'browser-211-results.json'),JSON.stringify({capturedAt:new Date().toISOString(),results},null,2));
  }
  for(const [site,url] of [['docs','https://docs.speechrelay.online/'],['www','https://www.speechrelay.online/pricing'],['play','https://play.speechrelay.online/'],['control','https://app.speechrelay.online/']]){
   const response=await p.goto(url,{waitUntil:'networkidle'});const row={site,width,url:p.url(),status:response.status(),blocked:[...blocked]};
   const button=p.getByRole('button',{name:'Menu',exact:true});
   if(await button.isVisible()){
    await button.press('Enter');if(site==='play')await expect(p.locator('#site-menu').getByRole('link',{name:/Sign in/})).toBeVisible();const links=p.locator('#site-menu a');row.menuLinks=await links.allTextContents();
    for(let i=0;i<await links.count();i++)await focus(links.nth(i));
    await p.screenshot({path:path.join(out,`${site}-menu-${width}.png`)});
    await p.keyboard.press('Escape');await expect(button).toBeFocused();await expect(button).toHaveAttribute('aria-expanded','false');row.escapeReturnsFocus=true;
   }else {if(site==='play')await expect(p.locator('#site-menu').getByRole('link',{name:/Sign in/})).toBeVisible();await p.screenshot({path:path.join(out,`${site}-menu-${width}.png`)});}
   row.footer=[];
   for(const label of ['Privacy','Terms']){
    const link=p.locator(`footer a[href$="/${label.toLowerCase()}"]`);const ring=await focus(link);const href=await link.getAttribute('href');
    await link.press('Enter');await p.waitForLoadState('networkidle');row.footer.push({label,href,ring,url:p.url(),status:(await context.request.get(p.url())).status()});
    await p.goto(url,{waitUntil:'networkidle'});
   }
   row.overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);expect(row.overflow).toBe(false);
   results.push(row);fs.writeFileSync(path.join(out,'browser-211-results.json'),JSON.stringify({capturedAt:new Date().toISOString(),results},null,2));
  }
  await context.close();
 }
 }finally{await browser.close();}
 console.log('PASS: targeted docs, keyboard links, anchors, pager ends, stub copy/fallback and settled public chrome');
})().catch(error=>{console.error(error);process.exitCode=1});
