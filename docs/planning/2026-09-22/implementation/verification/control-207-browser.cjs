const {chromium,expect}=require('/home3/adnan/repos/SpeechRelay/speechrelay-play/node_modules/@playwright/test');
const fs=require('fs'),out='/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-22/implementation/screenshots';
(async()=>{const browser=await chromium.launch();const results=[];for(const width of [375,768,1440]){const page=await browser.newPage({viewport:{width,height:950},reducedMotion:'reduce'});for(const storage of ['off','on'])for(const scenario of ['empty','loading','load-failed','hang','success']){
await page.goto(`http://127.0.0.1:3236/?storage=${storage}&scenario=${scenario}${scenario==='empty'?'&empty=1':''}`);
const region=page.getByRole('region',{name:storage==='on'?'Retention':'Retention preference',exact:true});
if(storage==='off')await expect(region).toContainText('Changing this preference does not start storing recordings.');
if(scenario==='loading')await expect(region).toContainText('Loading retention settings');
else if(scenario==='load-failed')await expect(region.getByRole('alert')).toBeVisible();
else if(scenario==='empty')await expect(region.getByRole('combobox')).toHaveCount(1);
else {await region.getByRole('combobox').first().selectOption('604800');if(scenario==='hang')await expect(region.getByRole('combobox').first()).toHaveAttribute('aria-disabled','true');else await expect(region.getByRole('status')).toContainText('saved');}
await page.screenshot({path:`${out}/control-207-${storage}-${scenario}-${width}.png`,fullPage:true});
if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('overflow');results.push({width,storage,scenario,fixture:true,overflow:false});
}await page.close();}await browser.close();fs.writeFileSync('/tmp/speechrelay-astra-20260922/control-207-browser-results.json',JSON.stringify(results,null,2));console.log('30 storage presentation scenarios passed');})().catch(e=>{console.error(e);process.exit(1)});
