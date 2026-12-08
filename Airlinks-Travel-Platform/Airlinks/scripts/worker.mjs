import { build } from "esbuild";
import { mkdirSync, copyFileSync } from "node:fs";
await build({
  entryPoints: ["server/worker.js"],
  outfile: "dist/server/index.js",
  bundle: true,
  format: "esm",
  target: "es2022",
  loader: { ".html": "text" },
  minify: true,
});
mkdirSync("dist/.openai", { recursive: true });
copyFileSync(".openai/hosting.json", "dist/.openai/hosting.json");
