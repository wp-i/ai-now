// Vinext copies all of public/, including original files for retired exhibitions.
// Limit exclusions to named archive films, and restore any that re-enter the catalog.
import { lstat, readFile, realpath, unlink, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readOutputTopics } from "../lib/output-catalog.js";
import { readUpdates } from "../lib/model-updates.js";

const retired = [
  "listen-to-meh.mp4", "valsera.mp4", "astra-piano.mp4",
  "red-scarf-gameplay.mp4", "pika-move.mp4",
];

export function excludedFilms(topics, updates) {
  const published = JSON.stringify([topics, updates]);
  return retired.filter(name => !published.includes("/originals/" + name));
}

async function prepare() {
  const root = await realpath(fileURLToPath(new URL("..", import.meta.url)));
  const dist = join(root, "dist");
  const copies = join(dist, "client", "originals");
  if (await realpath(copies) !== copies) throw Error("Unexpected path for generated media");
  const topics = await readOutputTopics();
  if (!topics.length) throw Error("No catalog found");
  const skip = excludedFilms(topics, readUpdates(topics));
  let saved = 0;
  for (const name of skip) {
    const path = join(copies, name);
    const stat = await lstat(path).catch(error => {
      if (error.code !== "ENOENT") throw error;
    });
    if (!stat) continue;
    if (!stat.isFile()) throw Error("Expected a regular file at " + path);
    const original = await readFile(join(root, "public", "originals", name));
    if (!original.equals(await readFile(path))) throw Error("Unrecognized build copy of " + name);
    await unlink(path);
    saved += stat.size;
  }
  let bytes = 0;
  for (const path of await readdir(dist, { recursive: true })) {
    const stat = await lstat(join(dist, path));
    if (stat.isFile()) bytes += stat.size;
  }
  const mib = size => (size / 2 ** 20).toFixed(1) + " MiB";
  console.log("Build size", mib(bytes), "· archived copies omitted", mib(saved));
  if (bytes > 256 * 2 ** 20) throw Error("Release exceeds the Sites 256 MiB expanded limit");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await prepare();
