const fs=require('fs'),path=require('path'),Module=require('module');
const root=path.resolve(__dirname,'../../../..');
const ts=require(root+'/speechrelay-play/node_modules/typescript');
require.extensions['.ts']=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,file);
const {chromium,expect}=require(root+'/speechrelay-play/node_modules/@playwright/test');
const {openPlayground,startSession,acceptSession}=require(root+'/speechrelay-play/e2e/fixtures.ts');
const out='/tmp/sr-playground-audit';fs.mkdirSync(out,{recursive:true});
const rows=[];
async function drive(page,event){await page.evaluate(e=>window.__driveSocket(e),event);}
async function setup(browser,width){const context=await browser.newContext({baseURL:'http://127.0.0.1:3100',viewport:{width,height:900},reducedMotion:'reduce',acceptDownloads:true});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await openPlayground(page);await startSession(page);await acceptSession(page);return{context,page,errors};}
async function shot(page,name,width){await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});await page.screenshot({path:`${out}/${name}-${width}.png`,fullPage:true});}
async function download(page,name){const event=page.waitForEvent('download');await page.getByRole('button',{name:/^Download transcript/}).click();const d=await event;const file=await d.path();const text=fs.readFileSync(file,'utf8');fs.writeFileSync(__dirname+'/'+name+'.txt',text+'\n');return {filename:d.suggestedFilename(),text};}
(async()=>{const browser=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
for(const width of [375,768,1440]){
 let {context,page,errors}=await setup(browser,width);
 await drive(page,{type:'transcript.partial',speaker:'speaker_0',revision:1,stable_prefix_words:0,appended:['First','earlier','answer'],open_word:'',audio_end_s:1});
 await drive(page,{type:'transcript.partial',speaker:'speaker_1',revision:1,stable_prefix_words:0,appended:['Second','later','reply'],open_word:'',audio_end_s:5});
 await drive(page,{type:'transcript.partial',speaker:'speaker_0',revision:2,stable_prefix_words:3,appended:[],open_word:'CURRENTRETURN',audio_end_s:9});
 const view=page.getByRole('region',{name:'Conversation'});await expect(view).toContainText('CURRENTRETURN');
 rows.push({case:'open-word-order',width,turns:await view.locator(':scope > ol > li').allTextContents(),errors});await shot(page,'open-word-order',width);
 await context.close();
 ({context,page,errors}=await setup(browser,width));
 await page.evaluate(()=>{for(let i=0;i<8;i++){window.__driveSocket({type:'speaker.status',speaker:`speaker_${i}`,status:'admitted'});window.__driveSocket({type:'transcript.partial',speaker:`speaker_${i}`,revision:1,stable_prefix_words:0,appended:[`Voice${i+1}`,'has','its','own','words'],open_word:'',audio_end_s:i*3});}window.__driveSocket({type:'transcript.partial',speaker:'unknown',revision:1,stable_prefix_words:0,appended:['Unattributed','words','remain','visible'],open_word:'',audio_end_s:27});});
 await expect(page.getByRole('region',{name:'Conversation'})).toContainText('Unattributed');
 rows.push({case:'nine-identities',width,legend:await page.getByRole('list',{name:'Speakers'}).allTextContents(),unknownInTranscript:await page.getByRole('region',{name:'Conversation'}).getByRole('heading',{name:'Unknown speaker'}).count()});await shot(page,'nine-identities',width);
 await page.getByRole('button',{name:'Stop without final transcript'}).click();await expect(page.getByText('This session ended before SpeechRelay confirmed the final transcript. The text shown may not include everything that was said.')).toBeVisible();
 const d=await download(page,`unconfirmed-export-${width}`);rows.push({case:'unconfirmed-export',width,...d,heading:await page.getByRole('heading',{name:'Session complete',exact:true}).innerText(),visibleWarning:await page.getByText('This session ended before SpeechRelay confirmed the final transcript. The text shown may not include everything that was said.').innerText()});await shot(page,'unconfirmed-result',width);await context.close();
 ({context,page,errors}=await setup(browser,width));
 const words=Array.from({length:1500},(_,i)=>`word${i}`);
 await drive(page,{type:'transcript.partial',speaker:'speaker_0',revision:1,stable_prefix_words:0,appended:words,open_word:'',audio_end_s:100});
 const region=page.getByRole('region',{name:'Conversation'});await expect(region).toContainText('word1499');await region.evaluate(e=>e.scrollTop=0);await expect(page.getByRole('button',{name:'Jump to latest words'})).toBeVisible();
 const before=await region.locator('li p').first().innerText();
 await drive(page,{type:'transcript.partial',speaker:'speaker_0',revision:2,stable_prefix_words:1500,appended:['word1500','word1501','word1502'],open_word:'',audio_end_s:101});
 await expect(region).toContainText('word1502');
 rows.push({case:'paused-window-eviction',width,before:before.split(' ').slice(0,8),after:(await region.locator('li p').first().innerText()).split(' ').slice(0,8),scrollTop:await region.evaluate(e=>e.scrollTop),jumpVisible:await page.getByRole('button',{name:'Jump to latest words'}).isVisible()});await shot(page,'paused-window',width);const jump=page.getByRole('button',{name:'Jump to latest words'});await jump.focus();await page.keyboard.press('Enter');await expect.poll(()=>region.evaluate(e=>e.scrollHeight-e.scrollTop-e.clientHeight<24)).toBe(true);rows.push({case:'jump-keyboard-focus',width,active:await page.evaluate(()=>({tag:document.activeElement.tagName,conversation:document.activeElement.getAttribute('aria-label')}))});
 const exportFull=await download(page,`long-export-${width}`);rows.push({case:'long-export',width,hasFirst:exportFull.text.includes('word0 '),hasLast:exportFull.text.includes('word1502'),filename:exportFull.filename});await context.close();
 ({context,page,errors}=await setup(browser,width));
 await drive(page,{type:'transcript.final',speaker:'speaker_0',text:'Donaudampfschifffahrtsgesellschaftskapitän https://example.invalid/a/very-long-continuous-transcript-token-without-natural-line-breaks-1234567890'});
 const v=page.getByRole('region',{name:'Conversation'});await expect(v).toContainText('Donaudampfschiff');rows.push({case:'unbroken-output',width,dimensions:await v.evaluate(e=>({client:e.clientWidth,scroll:e.scrollWidth,page:document.documentElement.scrollWidth,viewport:innerWidth})),errors});await shot(page,'unbroken-output',width);await context.close();
}
await browser.close();fs.writeFileSync(__dirname+'/browser-results.json',JSON.stringify(rows,null,2)+'\n');console.log(JSON.stringify(rows.filter(r=>!r.text),null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
