// #316 rendered evidence: control's dashboard overview inside the shared
// chrome and the real DashboardNav, bundled with esbuild and served on
// 127.0.0.1:3238. ?state= picks a fixture: first, returning, history-off,
// exhausted, unknown, api-open. "before" renders the previous page's markup
// (NextStep, scopes, keys) from a checkout of the previous commit.
// Fixture data only: no database, ledger, storage or sign-in.
// Usage: CONTROL=<checkout> node overview.cjs before|after
const fs = require("fs"), path = require("path"), http = require("http");
const root = path.resolve(__dirname, "../../../..");
const control = process.env.CONTROL || root + "/speechrelay-control";
const label = process.argv[2] || "after";
const esbuild = require(root + "/speechrelay-control/node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild");
const { chromium } = require(root + "/speechrelay-play/node_modules/@playwright/test");
const out = `/tmp/claude-1079/sr-overview-316-${label}`;
const shots = path.join(__dirname, "screenshots", label);
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(shots, { recursive: true });
fs.writeFileSync(out + "/nav.js", "export const usePathname=()=>'/dashboard'; export const useRouter=()=>({refresh(){},push(){}}); export const notFound=()=>{}; export const redirect=()=>{};");
const view = label === "before"
  ? `import {NextStep} from '${control}/src/app/dashboard/next-step';import {ScopeSwitcher} from '${control}/src/app/dashboard/scope-switcher';import {KeysPanel} from '${control}/src/app/dashboard/keys-panel';
const View=(p)=><><div className={styles.intro}><h1>Dashboard</h1><NextStep playgroundOrigin={p.playgroundOrigin} apiAccess={p.apiAccess}/></div><nav aria-label="Organization and project" className={styles.scopes}><ScopeSwitcher label="Organization" currentId="org" choices={[{id:'org',name:'Personal',href:'/dashboard?org=org'}]}/><ScopeSwitcher label="Project" currentId="proj" choices={[{id:'proj',name:'Default',href:'/dashboard?org=org&project=proj'}]}/></nav><section aria-labelledby="keys-heading" className={styles.region}><h2 id="keys-heading">API keys</h2><p className={styles.regionLead}>Keys for the Default project in Personal. <a href="/dashboard/usage?org=org">View usage and quota</a></p><KeysPanel projectId="proj" keys={p.keys} apiAccess={p.apiAccess}/></section></>;`
  : `import {DashboardOverview} from '${control}/src/app/dashboard/overview';
const View=(p)=><DashboardOverview title="Dashboard" organizations={[{id:'org',name:'Personal'}]} organization={{id:'org',name:'Personal'}} projects={[{id:'proj',name:'Default'}]} project={{id:'proj',name:'Default'}} {...p}/>;`;
const source = `import React from 'react';import {createRoot} from 'react-dom/client';
import {DashboardNav} from '${control}/src/app/dashboard/dashboard-nav';
import {SiteHeader,SiteFooter,AccountSignedIn} from '${control}/src/design/site-chrome';
import '${control}/src/design/tokens.css';import '${control}/src/design/base.css';import styles from '${control}/src/app/dashboard/dashboard.module.css';
${view}
const states={
 first:{allowance:{status:'remaining',remainingSeconds:3600,lifetimeSeconds:3600},retentionSeconds:2592000},
 returning:{allowance:{status:'remaining',remainingSeconds:1270,lifetimeSeconds:3600},retentionSeconds:2592000},
 'history-off':{allowance:{status:'remaining',remainingSeconds:1270,lifetimeSeconds:3600},retentionSeconds:0},
 exhausted:{allowance:{status:'remaining',remainingSeconds:0,lifetimeSeconds:3600},retentionSeconds:2592000},
 unknown:{allowance:{status:'unknown'},retentionSeconds:null},
 'api-open':{allowance:{status:'unlimited'},retentionSeconds:604800,apiAccess:true,keys:[{key_id:'abcdefghijklmnop',project_id:'proj',label:'Build server',created_at:new Date('2026-09-20T10:00:00Z'),revoked_at:null,last_used_at:new Date('2026-10-03T08:00:00Z')}]},
};
const state=new URLSearchParams(location.search).get('state')||'first';
const p={playgroundOrigin:'https://play.speechrelay.online',storageLive:true,apiAccess:false,keys:[],...states[state]};
createRoot(document.getElementById('root')).render(<><SiteHeader current='app' account={<AccountSignedIn name='Fixture User' dashboardHref='/dashboard'/>}/><main id='main'><div className={styles.shell}><div className={styles.bar}><DashboardNav/></div><View {...p}/></div></main><SiteFooter current='app'/></>);`;
esbuild.buildSync({ stdin: { contents: source, loader: "tsx", resolveDir: control }, bundle: true, outfile: out + "/fixture.js", platform: "browser", jsx: "automatic", alias: { "@": control + "/src", "next/navigation": out + "/nav.js", "next/link": root + "/docs/planning/2026-09-22/implementation/verification/fixture-link.jsx" }, loader: { ".woff2": "file" }, nodePaths: [root + "/speechrelay-control/node_modules"], define: { "process.env.NODE_ENV": '"production"' }, logLevel: "error" });
fs.writeFileSync(out + "/index.html", '<!doctype html><html lang="en" data-mode="ink"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Overview fixture</title><link rel="stylesheet" href="/fixture.css"><body><div id="root"></div><script src="/fixture.js"></script></body></html>');
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  const asset = path.join(out, url);
  const file = path.extname(url) && fs.existsSync(asset) ? asset : path.join(out, "index.html");
  res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
  res.end(fs.readFileSync(file));
}).listen(3238);
(async () => {
  const browser = await chromium.launch();
  const rows = [];
  for (const width of [375, 768, 1440]) {
    const page = await (await browser.newContext({ viewport: { width, height: width === 375 ? 812 : 900 }, reducedMotion: "reduce" })).newPage();
    for (const state of ["first", "returning", "history-off", "exhausted", "unknown", "api-open"]) {
      await page.goto(`http://127.0.0.1:3238/dashboard?state=${state}`);
      await page.waitForSelector("main h1");
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `${shots}/${state}-${width}.png`, fullPage: true });
      if (state === "first" || state === "api-open") await page.screenshot({ path: `${shots}/${state}-first-screen-${width}.png` });
      const facts = await page.evaluate(() => {
        const main = document.querySelector("main");
        const headings = [...main.querySelectorAll("h1,h2,h3")].map((h) => `${h.tagName}:${h.textContent.trim()}`);
        const filled = [...main.querySelectorAll("a,button")].filter((e) => getComputedStyle(e).backgroundColor !== "rgba(0, 0, 0, 0)" && e.offsetParent).map((e) => e.textContent.trim());
        const openPlayground = [...main.querySelectorAll("a")].find((a) => a.textContent.trim() === "Open the playground");
        return { headings, filled, openPlaygroundTop: openPlayground ? Math.round(openPlayground.getBoundingClientRect().top) : null, scrollWidth: document.documentElement.scrollWidth };
      });
      const tab = [];
      if (state === "returning") {
        await page.evaluate(() => document.activeElement?.blur());
        for (let i = 0; i < 16; i++) { await page.keyboard.press("Tab"); tab.push(await page.evaluate(() => { const e = document.activeElement; return `${e.tagName}:${e.textContent.trim().slice(0, 30)}${getComputedStyle(e).outlineStyle !== "none" ? " [ring]" : ""}`; })); }
      }
      rows.push({ width, state, ...facts, ...(tab.length ? { tab } : {}) });
    }
    await page.close();
  }
  fs.writeFileSync(path.join(__dirname, `${label}.json`), JSON.stringify(rows, null, 2) + "\n");
  console.log(JSON.stringify(rows.filter((r) => r.width === 375), null, 1));
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
