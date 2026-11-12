// MapLibre GL runs its tile parsing in a web worker that must be served as a real file.
// This copies the worker that matches the installed version into /public before dev and build.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const dist = path.dirname(require.resolve("maplibre-gl/dist/maplibre-gl-worker.mjs"));
const target = path.resolve(process.cwd(), "public", "vendor");
mkdirSync(target, { recursive: true });
copyFileSync(path.join(dist, "maplibre-gl-worker.mjs"), path.join(target, "maplibre-gl-worker.mjs"));
console.log("Copied MapLibre worker to public/vendor/");
