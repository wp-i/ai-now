// Optional, networked release check. No account, cookies or editorial writes.
import { readOutputTopics } from "../lib/output-catalog.js";
import { readUpdates } from "../lib/model-updates.js";
import { reviewedThrough } from "../content/model-updates.js";
import { beijingDate } from "../lib/editorial-schema.mjs";

const topics = await readOutputTopics();
const works = topics.flatMap(t => t.items);
const entries = readUpdates(topics);
const age = (Date.parse(beijingDate(new Date())) - Date.parse(reviewedThrough)) / 86400000;
console.log(`已核对至 ${reviewedThrough}（距今 ${age} 天） · ${works.length} 件作品 · ${entries.length} 条动态`);
if (age >= 7) console.warn("距上次核对已满一周，请检查各厂商的新公告。");

const targets = new Map();
function add(id, url, media = false) {
  if (!url?.startsWith("https://")) return;
  const dest = new URL(url);
  dest.hash = "";
  if (!targets.has(dest.href)) targets.set(dest.href, { id, url: dest.href, media });
}
for (const item of [...works, ...entries]) {
  for (const link of [item.source, item.credit, item.detail, item.demo?.study?.original, item.demo?.trial?.official,
    item.demo?.trial?.access, item.demo?.trial?.otherTest,
    item.experience, ...(item.experience?.worlds ?? [])]) {
    add(item.id, link?.url);
  }
  add(item.id, item.video?.src ?? item.demo?.video?.src, true);
  for (const clip of item.demo?.pair?.clips ?? []) add(item.id, clip.src, true);
}

let failed = 0;
const queue = targets.values();
async function check({ id, url, media }) {
  const headers = { "User-Agent": "Mozilla/5.0 (compatible; ai-yesterday editorial link check)" };
  if (media) headers.Range = "bytes=0-1023";
  const res = await fetch(url, { signal: AbortSignal.timeout(18000), headers });
  const type = res.headers.get("content-type") || "";
  await res.body?.cancel();
  if (!res.ok || (media && !type.startsWith("video/"))) throw Error(res.status + " " + type);
  console.log(res.status, id, new URL(url).host);
}
async function next() {
  for (const item of queue) {
    try {
      await check(item);
    } catch {
      try {
        await check(item);
      } catch (error) {
        failed++;
        console.error("需复查", item.id, item.url, error.cause?.code ?? error.message);
      }
    }
  }
}
await Promise.all(Array.from({ length: 5 }, next));
console.log(`${targets.size - failed}/${targets.size} 个外部地址可达。请另行检查锚点、播放及互动效果。`);
if (failed) process.exitCode = 1;
