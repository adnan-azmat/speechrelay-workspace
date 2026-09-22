const path=require('node:path'),fs=require('node:fs');
const {chromium,expect}=require(path.resolve(__dirname,'../../../../speechrelay-play/node_modules/@playwright/test'));
(async()=>{const browser=await chromium.launch();const rows=[];try{
for(const [variant,base] of [['marketing','https://www.speechrelay.online'],['playground','https://play.speechrelay.online']]){
 const p=await browser.newPage({viewport:{width:375,height:1000}});const errors=[];p.on('pageerror',e=>errors.push(e.message));const response=await p.goto(base);expect(response.status()).toBe(200);
 const fig=p.getByRole('figure',{name:'Illustrative conversation with synthetic voices'});await expect(fig).toBeVisible();const a=fig.locator('audio');expect(await a.evaluate(a=>a.muted&&a.paused&&a.preload==='auto')).toBe(true);
 expect(await fig.innerText()).not.toMatch(/Together|Speech to text|Free playground:/);
 await fig.getByRole('button',{name:'Turn sound on',exact:true}).click();await fig.getByRole('button',{name:'Replay example',exact:true}).click();await expect.poll(()=>a.evaluate(a=>!a.muted&&!a.paused&&a.currentTime>3.3),{intervals:[50]}).toBe(true);await expect(fig.locator('[data-speaking=true]')).toHaveCount(2);
 await fig.getByRole('button',{name:'Pause example',exact:true}).click();await expect(fig).toHaveAttribute('data-playback','paused');await fig.getByRole('button',{name:'Mute example',exact:true}).click();expect(await a.evaluate(a=>a.muted&&a.paused)).toBe(true);await fig.screenshot({path:path.join(__dirname,variant+'-public.png')});expect(errors).toEqual([]);
 if(variant==='marketing'){const deleted=await p.goto(base+'/demo-preview');expect(deleted.status()).toBe(404);}
 rows.push({variant,base,preloadedMuted:true,mediaPlayback:true,overlap:true,controls:true});await p.close();
}
fs.writeFileSync(path.join(__dirname,'public-browser.json'),JSON.stringify({rows,preview404:true},null,2)+'\n');console.log('PASS: public www/play media preload, opt-in playback, overlap, pause/mute; removed preview returns 404.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
