// Offline replay of committed browser evidence; no browser, network or models.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const root = '/home3/adnan/repos/SpeechRelay';
const require = createRequire(`${root}/speechrelay-play/package.json`);
const ts = require('typescript');
const compiled = ts.transpileModule(readFileSync(`${root}/speechrelay-play/src/lib/transcript.ts`, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2023 },
}).outputText;
const sandbox = { exports: {} };
vm.runInNewContext(compiled, sandbox);
const t = sandbox.exports;
for (const speaker of ['speaker_0', 'speaker_4', 'speaker_7']) {
  const state = t.applyFinal(t.emptyTranscript(), { speaker, text: 'words must survive' });
  console.log(JSON.stringify({ speaker, retained: Object.keys(state.speakers) }));
}
for (const name of ['n3-249', 'n3-demo']) {
  let state = t.emptyTranscript();
  const events = JSON.parse(readFileSync(`${root}/docs/planning/2026-09-27/${name}/ui-events.json`));
  const counts = {};
  for (const { event: e } of events) {
    counts[e.type] = (counts[e.type] || 0) + 1;
    if (e.type === 'transcript.partial') state = t.applyPartial(state, e);
    if (e.type === 'transcript.final') state = t.applyFinal(state, e);
  }
  console.log(JSON.stringify({ name, counts, turns: state.turns.length,
    oneWordTurns: state.turns.filter(x => x.end - x.start === 1).length,
    words: Object.values(state.speakers).map(x => x.length) }));
}
