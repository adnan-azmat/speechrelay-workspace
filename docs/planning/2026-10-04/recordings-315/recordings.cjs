// #315 rendered evidence: control's real DashboardNav, HistoryPanel and
// SessionDetail inside the shared chrome, bundled with esbuild and served on
// 127.0.0.1:3237. Paths decide the view, so the Back link and native Back are
// real navigations: /dashboard/sessions (list), /dashboard/sessions/<id>
// (detail), ?empty=1 (confirmed empty). Fixture data only: no database,
// storage or sign-in is involved.
// Usage: CONTROL=<checkout> node recordings.cjs <label>
const fs = require("fs"), path = require("path"), http = require("http");
const root = path.resolve(__dirname, "../../../..");
const control = process.env.CONTROL || root + "/speechrelay-control";
const label = process.argv[2] || "after";
const esbuild = require(root + "/speechrelay-control/node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild");
const { chromium, expect } = require(root + "/speechrelay-play/node_modules/@playwright/test");
const out = `/tmp/claude-1079/sr-recordings-315-${label}`;
const shots = path.join(__dirname, "screenshots", label);
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(shots, { recursive: true });
fs.writeFileSync(out + "/nav.js", "export const usePathname=()=>location.pathname; export const useRouter=()=>({refresh(){},push(){}}); export const notFound=()=>{}; export const redirect=()=>{};");
const source = `import React from 'react';import {createRoot} from 'react-dom/client';
import {SessionDetail} from '${control}/src/app/dashboard/sessions/[sessionId]/session-detail';
import {HistoryPanel} from '${control}/src/app/dashboard/history-panel';
import {DashboardNav} from '${control}/src/app/dashboard/dashboard-nav';
import {SiteHeader,SiteFooter,AccountSignedIn} from '${control}/src/design/site-chrome';
import '${control}/src/design/tokens.css';import '${control}/src/design/base.css';import styles from '${control}/src/app/dashboard/dashboard.module.css';
const day=86400000, now=Date.parse('2026-10-04T12:00:00Z');
const at=(h)=>new Date(now-h*3600000).toISOString();
const row=(id,h,o)=>({session_id:id,mode:'mt_asr',started_at:at(h),audio_seconds:134,retention_seconds:2592000,expires_at:new Date(Date.parse(at(h))+30*day).toISOString(),has_audio:true,has_transcript:true,...o});
const rows=[row('rec-1',2),row('rec-2',26,{has_audio:false,audio_seconds:61}),row('rec-3',50,{audio_seconds:2950}),row('rec-4',72,{retention_seconds:604800,expires_at:new Date(Date.parse(at(72))+7*day).toISOString()}),row('rec-5',100,{has_transcript:false}),row('rec-6',29*24+10,{audio_seconds:20})];
const turns=Array.from({length:8},(_,i)=>({speaker:'speaker_'+i,start_s:i*7+1,end_s:i*7+5,speech_start_s:i*7+0.6,text:'Voice '+(i+1)+' says the words kept in this saved recording, long enough to wrap onto a second line.'}));
turns.push({speaker:'unknown',start_s:60,end_s:62,speech_start_s:60,text:'Words nobody was matched to.'});
const params=new URLSearchParams(location.search);window.__lead=${JSON.stringify(process.argv[2]!=='before')};
const parts=location.pathname.split('/').filter(Boolean);
const detailId=parts[2];
window.fetch=async()=>Response.json({sessions:params.get('empty')?[]:rows,sync:'complete',sync_progress:{status:'complete',inserted:0},next_cursor:null});
let page;
if(detailId){const r=rows.find(x=>x.session_id===detailId)||rows[0];page=<SessionDetail session={{...r,ended_at:r.started_at,source:'The playground',has_audio:r.has_audio,transcript_status:r.has_transcript?'stored':'none',turns:r.has_transcript?turns:[]}}/>;}
else page=<><h1>Recordings</h1>{window.__lead?<p className={styles.regionLead}>Playground sessions kept in your account, newest first. Open one to read its transcript and play its audio where it was kept.</p>:null}<div className={styles.region}><HistoryPanel storageLive initialHistory={{ok:true,sessions:params.get('empty')?[]:rows,sync:'complete',syncProgress:{status:'complete',inserted:0},nextCursor:null}}/></div></>;
createRoot(document.getElementById('root')).render(<><SiteHeader current='app' account={<AccountSignedIn name='Fixture User' dashboardHref='/dashboard'/>}/><main id='main'><div className={styles.shell}><div className={styles.bar}><DashboardNav/></div>{page}</div></main><SiteFooter current='app'/></>);`;
esbuild.buildSync({ stdin: { contents: source, loader: "tsx", resolveDir: control }, bundle: true, outfile: out + "/fixture.js", platform: "browser", jsx: "automatic", alias: { "@": control + "/src", "next/navigation": out + "/nav.js", "next/link": root + "/docs/planning/2026-09-22/implementation/verification/fixture-link.jsx" }, loader: { ".woff2": "file" }, nodePaths: [root + "/speechrelay-control/node_modules"], define: { "process.env.NODE_ENV": '"production"' }, logLevel: "error" });
fs.writeFileSync(out + "/index.html", '<!doctype html><html lang="en" data-mode="ink"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Recordings fixture</title><link rel="stylesheet" href="/fixture.css"><body><div id="root"></div><script src="/fixture.js"></script></body></html>');
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  const asset = path.join(out, url);
  const file = path.extname(url) && fs.existsSync(asset) ? asset : path.join(out, "index.html");
  res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
  res.end(fs.readFileSync(file));
}).listen(3237);
const base = "http://127.0.0.1:3237";
async function ready(page) { await page.evaluate(async () => { await document.fonts.ready; await new Promise((r) => setTimeout(r, 50)); }); }
async function tabs(page, n) {
  const seen = [];
  for (let i = 0; i < n; i++) {
    await page.keyboard.press("Tab");
    seen.push(await page.evaluate(() => { const e = document.activeElement; const o = getComputedStyle(e).outlineStyle; return `${e.tagName}:${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 32)}${o !== "none" ? " [ring]" : ""}`; }));
  }
  return seen;
}
(async () => {
  const browser = await chromium.launch();
  const rows = [];
  for (const width of [375, 768, 1440]) {
    const page = await (await browser.newContext({ viewport: { width, height: width === 375 ? 812 : 900 }, reducedMotion: "reduce", timezoneId: "Asia/Kolkata" })).newPage();
    await page.goto(`${base}/dashboard/sessions`);
    await expect(page.locator("main li").first()).toBeVisible();
    await ready(page);
    await page.screenshot({ path: `${shots}/list-${width}.png`, fullPage: true });
    rows.push({ width, view: "list", scrollWidth: await page.evaluate(() => document.documentElement.scrollWidth), current: await page.locator('nav[aria-label="Dashboard"] [aria-current]').allTextContents(), tab: await tabs(page, 14) });
    await page.goto(`${base}/dashboard/sessions?empty=1`);
    await ready(page);
    await page.screenshot({ path: `${shots}/empty-${width}.png`, fullPage: true });
    await page.goto(`${base}/dashboard/sessions/rec-4`);
    await ready(page);
    await page.screenshot({ path: `${shots}/detail-${width}.png`, fullPage: true });
    await page.screenshot({ path: `${shots}/detail-first-${width}.png` });
    rows.push({ width, view: "detail", scrollWidth: await page.evaluate(() => document.documentElement.scrollWidth), current: await page.locator('nav[aria-label="Dashboard"] [aria-current]').allTextContents(), tab: await tabs(page, 34) });
    const back = page.getByRole("link", { name: /Back to (recordings|session history)/ });
    if (await back.count()) {
      await back.click();
      await page.waitForLoadState();
      await ready(page);
      rows.push({ width, view: "back-link", url: page.url().replace(base, ""), rowTop: await page.evaluate(() => { const t = document.querySelector(":target"); return t ? Math.round(t.getBoundingClientRect().top) : null; }) });
      await page.screenshot({ path: `${shots}/back-${width}.png` });
    }
    await page.close();
  }
  fs.writeFileSync(path.join(__dirname, `${label}.json`), JSON.stringify(rows, null, 2) + "\n");
  console.log(JSON.stringify(rows, null, 1));
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
