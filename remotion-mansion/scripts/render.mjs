// npm run render              -> composición Horizontal en out/video-horizontal.mp4
// npm run render -- Vertical  -> composición Vertical en out/video-vertical.mp4
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";

const args = process.argv.slice(2);
const vertical = args.length > 0 && args[0].toLowerCase() === "vertical";
const extra = args.slice(vertical ? 1 : 0).filter((a) => a.toLowerCase() !== "horizontal");
const comp = vertical ? "Vertical" : "Horizontal";
const out = vertical ? "out/video-vertical.mp4" : "out/video-horizontal.mp4";

mkdirSync("out", { recursive: true });
console.log(`Renderizando ${comp} → ${out}`);
const r = spawnSync("npx", ["remotion", "render", "src/index.ts", comp, out, ...extra], {
  stdio: "inherit",
  shell: process.platform === "win32",
});
if (r.status === 0) console.log(`Listo: ${out}`);
process.exit(r.status ?? 1);
