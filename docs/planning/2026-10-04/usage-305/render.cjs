// #305: render the real UsageTable with synthetic grants, without auth or storage.
// node render.cjs <out-dir>; serve the folder and open ?case=<name>.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../../../../speechrelay-control");
const esbuild = require(
  root + "/node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild",
);
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const source = `import React from 'react';import {createRoot} from 'react-dom/client';
import {UsageTable} from '${root}/src/app/dashboard/usage-table';
import {SiteHeader,SiteFooter,AccountSignedIn} from '${root}/src/design/site-chrome';
import '${root}/src/design/tokens.css';import '${root}/src/design/base.css';
const g=(id,f)=>({key_id:id,label:'playground',project_id:'fixture-project',revoked_at:null,expires_at:null,quota_audio_seconds:300,consumed_audio_seconds:0,scopes:'stream',...f});
const ended='2026-10-04T09:00:00+00:00';
const cases={
 expired:[g('e1',{expires_at:ended,consumed_audio_seconds:30})],
 revoked:[g('e1',{expires_at:ended,consumed_audio_seconds:30}),g('r1',{label:'revoked unlimited',revoked_at:'2026-10-03T00:00:00+00:00',quota_audio_seconds:null,consumed_audio_seconds:1})],
 mixed:[g('e1',{expires_at:ended,consumed_audio_seconds:300}),g('e2',{expires_at:ended,consumed_audio_seconds:120.4}),g('a1',{expires_at:'2026-10-04T10:30:00+00:00',consumed_audio_seconds:50}),g('k1',{label:'Production transcription key',project_id:'api-project',quota_audio_seconds:3600,consumed_audio_seconds:1250,scopes:''})],
};
const keys=cases[new URLSearchParams(location.search).get('case')||'expired'];
createRoot(document.getElementById('root')).render(<><SiteHeader current="app" account={<AccountSignedIn name="Fixture User" dashboardHref="/dashboard"/>}/><main id="main"><UsageTable projects={[{id:'fixture-project',name:'Playground'},{id:'api-project',name:'Default'}]} keys={keys} now={new Date('2026-10-04T10:00:00Z')}/></main><SiteFooter current="app"/></>);`;
esbuild.buildSync({
  stdin: { contents: source, loader: "tsx", resolveDir: root },
  bundle: true,
  outfile: out + "/fixture.js",
  platform: "browser",
  jsx: "automatic",
  alias: {
    "@": root + "/src",
    "next/navigation": path.resolve(
      __dirname,
      "../../2026-09-22/implementation/verification/fixture-navigation.js",
    ),
  },
  loader: { ".woff2": "file" },
  nodePaths: [root + "/node_modules"],
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "warning",
});
fs.writeFileSync(
  out + "/index.html",
  '<!doctype html><html lang="en" data-mode="ink"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Synthetic usage evaluation</title><link rel="stylesheet" href="/fixture.css"><body><div id="root"></div><script src="/fixture.js"></script></body></html>',
);
