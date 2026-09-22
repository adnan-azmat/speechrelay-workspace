const {chromium,expect}=require('/home3/adnan/repos/SpeechRelay/speechrelay-play/node_modules/@playwright/test');
const fs=require('fs');const out='/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-22/implementation/screenshots';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({headless:true});const results=[];
for(const width of [375,768,1440]) {
 const page=await browser.newPage({viewport:{width,height:950},reducedMotion:'reduce'});
 page.on('pageerror',error=>{throw error});
 for(const scenario of ['lost','readback-failed','pending','401','blocked']){
  await page.goto('http://127.0.0.1:3236/?scenario='+scenario);
  const retention=page.getByRole('region',{name:/^Retention(?: preference)?$/,exact:true});
  const erasure=page.getByRole('region',{name:'Erase playground history',exact:true});
  const account=page.getByRole('region',{name:'Delete account',exact:true});
  await retention.getByRole('combobox').first().selectOption('604800');
  if(scenario==='lost') {await expect(retention.getByRole('status')).toContainText('Current settings loaded');await expect(retention.getByRole('combobox').first()).toHaveValue('604800');}
  if(scenario==='readback-failed')await expect(retention).toContainText('Displayed settings are unconfirmed');
  if(scenario==='401')await expect(retention.getByRole('link',{name:'Sign in to continue'})).toHaveAttribute('href','/signin?callbackUrl=%2Fdashboard%2Fsettings');
  await erasure.getByRole('button',{name:'Erase playground history',exact:true}).click();
  await erasure.getByRole('button',{name:'Yes, erase playground history',exact:true}).click();
  await expect(erasure.getByRole('button',{name:'Erase playground history',exact:true})).toBeVisible();
  await account.getByRole('button',{name:'Delete account',exact:true}).click();
  await account.getByRole('textbox').fill('DELETE');await account.getByRole('button',{name:'Delete account',exact:true}).click();
  if(scenario==='401')await expect(account.getByRole('link',{name:'Sign in to continue'})).toBeVisible();
  else if(scenario==='blocked')await expect(account.getByRole('alert')).toContainText('other members');
  else await expect(account.getByRole('button',{name:'Reload to check account'})).toBeVisible();
  if(scenario==='readback-failed'){const check=erasure.getByRole('button',{name:'Check current state'});await check.focus();await page.keyboard.press('Enter');await expect(check).toBeEnabled();await expect(check).toBeFocused();}
  await page.screenshot({path:`${out}/control-${scenario}-${width}.png`,fullPage:true});
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);if(overflow)throw Error(`overflow ${scenario} ${width}`);
  results.push({width,scenario,requests:await page.evaluate(()=>window.fixtureRequests)});
 }
 await page.goto('http://127.0.0.1:3236/');
 const erasure=page.getByRole('region',{name:'Erase playground history',exact:true});
 const trigger=erasure.getByRole('button',{name:'Erase playground history',exact:true});await trigger.focus();await page.keyboard.press('Enter');await expect(erasure.getByRole('button',{name:'Yes, erase playground history'})).toBeFocused();await page.keyboard.press('Escape');await expect(trigger).toBeFocused();
 const account=page.getByRole('region',{name:'Delete account',exact:true});const del=account.getByRole('button',{name:'Delete account',exact:true});await del.focus();await page.keyboard.press('Enter');await expect(account.getByRole('textbox')).toBeFocused();await page.keyboard.press('Escape');await expect(del).toBeFocused();
 results.push({width,keyboard:'Enter opens confirmation and focuses action/input; Escape restores initiator',focus:await del.evaluate(el=>({style:getComputedStyle(el).outlineStyle,width:getComputedStyle(el).outlineWidth}))});
 await page.close();
}
fs.writeFileSync('/tmp/speechrelay-astra-20260922/control-browser-results.json',JSON.stringify(results,null,2));await browser.close();console.log('Control fixture scenarios and keyboard checks passed at all three widths');})().catch(e=>{console.error(e);process.exit(1)});
