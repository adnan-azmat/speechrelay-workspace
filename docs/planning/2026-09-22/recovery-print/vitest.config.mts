import { createRequire } from "node:module";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(resolve(process.cwd(), "package.json"));
const { defineConfig } = require("vitest/config");
const here = dirname(fileURLToPath(import.meta.url));
export default defineConfig({
  resolve: {
    alias: {
      "@": resolve(process.cwd(), "src"),
      "@fixture/db": resolve(process.cwd(), "tests/helpers/db"),
    },
  },
  test: {
    globals: true,
    environment: "node",
    include: [resolve(here, "*.test.ts")],
    pool: "threads",
    maxWorkers: 1,
    fileParallelism: false,
    testTimeout: 30000,
    server: { deps: { inline: ["next-auth"] } },
  },
});
