// #298 saved view: renders control's SessionDetail with long words in an
// ordinary turn and an overlap stretch, then measures the Conversation region
// at 375/768/1440 px. Adapted from ../playground-audit/render-recordings.cjs.
// Usage: node saved.cjs <outdir>  (serves <outdir> on 127.0.0.1:3236 itself)
const fs = require("fs"), path = require("path"), http = require("http");
const root = path.resolve(__dirname, "../../../..");
const control = root + "/speechrelay-control";
const esbuild = require(control + "/node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild");
const { chromium, expect } = require(root + "/speechrelay-play/node_modules/@playwright/test");
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const source = `import React from 'react';import {createRoot} from 'react-dom/client';
import {SessionDetail} from '${control}/src/app/dashboard/sessions/[sessionId]/session-detail';
import {SiteHeader,SiteFooter,AccountSignedIn} from '${control}/src/design/site-chrome';
import '${control}/src/design/tokens.css';import '${control}/src/design/base.css';import styles from '${control}/src/app/dashboard/dashboard.module.css';
const word='Donaudampfschifffahrtsgesellschaftskapitän', url='https://example.invalid/a/very-long-continuous-transcript-token-without-natural-line-breaks-1234567890';
const session={session_id:'fixture-session',mode:'mt_asr',started_at:'2026-10-04T01:00:00Z',ended_at:'2026-10-04T01:02:00Z',audio_seconds:120,retention_seconds:2592000,has_audio:true,has_transcript:true,source:'playground',transcript_status:'stored',turns:[
 {speaker:'speaker_0',start_s:1,end_s:10,speech_start_s:0.5,text:word+' '+url},
 {speaker:'speaker_1',start_s:20,end_s:21,speech_start_s:20,text:word},
 {speaker:'speaker_0',start_s:21.2,end_s:22,speech_start_s:21.2,text:url},
 {speaker:'speaker_1',start_s:22.2,end_s:23,speech_start_s:22.2,text:'x'.repeat(80)}]};
createRoot(document.getElementById('root')).render(<><SiteHeader current='app' account={<AccountSignedIn name='Fixture User' dashboardHref='/dashboard'/>}/><main id='main'><div className={styles.shell}><SessionDetail session={session}/></div></main><SiteFooter current='app'/></>);`;
esbuild.buildSync({ stdin: { contents: source, loader: "tsx", resolveDir: control }, bundle: true, outfile: out + "/fixture.js", platform: "browser", jsx: "automatic", alias: { "@": control + "/src", "next/navigation": root + "/docs/planning/2026-09-22/implementation/verification/fixture-navigation.js", "next/link": root + "/docs/planning/2026-09-22/implementation/verification/fixture-link.jsx" }, loader: { ".woff2": "file" }, nodePaths: [control + "/node_modules"], define: { "process.env.NODE_ENV": '"production"' }, logLevel: "warning" });
fs.writeFileSync(out + "/index.html", '<!doctype html><html lang="en" data-mode="ink"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Saved session fixture</title><link rel="stylesheet" href="/fixture.css"><body><div id="root"></div><script src="/fixture.js"></script></body></html>');
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const file = path.join(out, req.url.split("?")[0] === "/" ? "index.html" : req.url.split("?")[0]);
  if (!fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
  res.end(fs.readFileSync(file));
}).listen(3236);
(async () => {
  const browser = await chromium.launch();
  const rows = [];
  for (const width of [375, 768, 1440]) {
    const page = await (await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" })).newPage();
    await page.goto("http://127.0.0.1:3236/");
    const view = page.getByRole("region", { name: "Conversation" });
    await expect(view).toContainText("Speaking at the same time");
    await page.evaluate(() => document.fonts.ready);
    rows.push({ width, dimensions: await view.evaluate((e) => ({ client: e.clientWidth, scroll: e.scrollWidth, page: document.documentElement.scrollWidth, viewport: innerWidth })) });
    await page.screenshot({ path: `${__dirname}/screenshots/saved-long-words-${width}.png`, fullPage: true });
  }
  fs.writeFileSync(__dirname + "/results-saved-long-words.json", JSON.stringify(rows, null, 2) + "\n");
  console.log(JSON.stringify(rows));
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
