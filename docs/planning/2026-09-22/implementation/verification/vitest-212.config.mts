import { resolve } from "node:path";
// Run from speechrelay-control; this evidence harness imports actual app code.
const control = process.cwd();
export default { resolve: { alias: {
  "@": resolve(control, "src"),
  "@fixture/db": resolve(control, "tests/helpers/db.ts"),
  "vitest": resolve(control, "node_modules/vitest/dist/index.js"),
}}, test: { environment: "node", include: [resolve(control,
  "../docs/planning/2026-09-22/implementation/verification/repro-212.test.ts")],
  fileParallelism: false, testTimeout: 30000 } };
