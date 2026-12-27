import assert from "node:assert/strict";
import { stat } from "node:fs/promises";
import test from "node:test";
import { modelUpdates, reviewedThrough } from "../content/model-updates.js";
import { readUpdates, categories, filterPath, filterUpdates, homeUpdates, updatePath } from "../lib/model-updates.js";
import { readOutputTopics } from "../lib/output-catalog.js";
import { beijingDate } from "../lib/editorial-schema.mjs";

const topics = await readOutputTopics();
const updates = readUpdates(topics);
const first = modelUpdates[0];
const reviewAt = new Date(reviewedThrough + "T15:59:59Z");
const at = (entries, now = reviewAt) => readUpdates(topics, now, entries);

test("all reviewed announcements have sources, stable anchors and public examples", async () => {
  assert.ok(reviewedThrough <= beijingDate(new Date()));
  assert.equal(updates.length, modelUpdates.length);
  assert.equal(new Set(updates.map(row => updatePath(row.id))).size, updates.length);
  assert.deepEqual(new Set(updates.map(row => row.category)), new Set(Object.keys(categories)));
  assert.equal(homeUpdates(updates).length, 3);
  const dates = updates.map(row => row.date);
  assert.deepEqual(dates, dates.toSorted().reverse());
  for (const item of updates) {
    assert.ok(item.date <= reviewedThrough);
    const record = modelUpdates.find(row => row.id === item.id);
    assert.deepEqual(item.examples.map(ex => ex.id), record.related ?? [], item.title);
    for (const ex of item.examples) {
      const topic = topics.find(t => t.items.some(work => work.id === ex.id));
      assert.equal(ex.url, "/topics/" + topic.slug + "#" + ex.id);
    }
    if (item.demo) {
      const file = new URL("../public" + item.demo.video.poster, import.meta.url);
      assert.ok((await stat(file)).size > 0);
    }
  }
});

test("timestamps respect Beijing midnight, source dates retain their original day", () => {
  const now = new Date("2026-12-18T16:00:00Z");
  const timed = { ...first, announced: now.toISOString() };
  const dated = { ...first, announced: "2026-12-18" };
  assert.equal(at([timed], new Date(now.getTime() - 1)).length, 0);
  assert.equal(at([timed], now)[0].date, "2026-12-19");
  assert.equal(at([dated], now)[0].date, "2026-12-18");
  assert.deepEqual(at([{ ...first, announced: "2026-12-20" }], now), []);
  assert.deepEqual(at([{ ...first, announced: "2030-01-01" }], new Date("2030-02-01")), []);
});

test("duplicates, invalid dates, sources and out-of-range playback cues stay unpublished", () => {
  assert.deepEqual(at([null, null, first, { ...first, title: "duplicate" }]), []);
  for (const change of [
    { category: "other" }, { announced: "2026-02-30" }, { headline: " " },
    { source: { label: "来源", url: "javascript:alert(1)" } },
  ]) assert.deepEqual(at([{ ...first, ...change }]), []);
  const entry = structuredClone(modelUpdates.find(row => row.demo?.video.cues));
  entry.demo.video.cues[0].at = Math.ceil(entry.demo.video.duration);
  assert.deepEqual(at([entry]), []);
});

test("removing a gallery example drops its deep link without unpublishing the release", () => {
  const entry = modelUpdates.find(row => row.related?.length);
  const [standalone] = readUpdates([], reviewAt, [entry]);
  assert.equal(standalone.id, entry.id);
  assert.deepEqual(standalone.examples, []);
});

const searchSamples = [
  { provider: "Google", title: "Gemini Helium", category: "tools", examples: [] },
  { provider: "Google", title: "Gemini Live", category: "voice", examples: [],
    demo: { title: "对话", video: { cues: [{ label: "中途插话" }] } } },
  { provider: "腾讯混元", title: "Hy Image 3.5", category: "visual", summary: "透明背景", examples: [] },
];

test("model search supports common names, mixed scripts, punctuation and related work", () => {
  const titles = q => filterUpdates(searchSamples, { q }).filtered.map(entry => entry.title);
  assert.deepEqual(titles("ＨＹ－Ｉｍａｇｅ ３．５"), ["Hy Image 3.5"]);
  assert.deepEqual(titles("腾讯  透明背景"), ["Hy Image 3.5"]);
  assert.deepEqual(titles("谷歌 语音"), ["Gemini Live"]);
  assert.deepEqual(titles("中途插话"), ["Gemini Live"]);
  assert.deepEqual(titles("Gemini"), ["Gemini Helium", "Gemini Live"]);
  for (const update of updates) {
    for (const { title } of update.examples) {
      assert.ok(filterUpdates(updates, { q: title }).filtered.includes(update));
    }
  }
});

test("category and search work together and preserve shareable URLs", () => {
  const all = filterUpdates(searchSamples, { q: "谷歌" });
  assert.equal(all.matchCount, 2);
  const voice = filterUpdates(searchSamples, { category: "voice", q: "谷歌" });
  assert.equal(voice.matchCount, all.matchCount);
  assert.deepEqual(voice.filtered.map(item => item.title), ["Gemini Live"]);
  const empty = filterUpdates(searchSamples, { category: "voice", q: "混元" });
  assert.equal(empty.filtered.length, 0);
  assert.equal(empty.matchCount, 1);
  assert.equal(filterPath("all"), "/updates");
  assert.equal(filterPath("tools"), "/updates?category=tools");
  const q = "视频 & demo+#";
  const url = new URL(filterPath("visual", q), "https://example.org");
  assert.deepEqual(Object.fromEntries(url.searchParams), { category: "visual", q });
  assert.equal(url.hash, "");
});

test("empty, repeated and malformed search parameters do not break the public list", () => {
  for (const q of ["   ", ["Gemini", "Claude"], null]) {
    assert.deepEqual(filterUpdates(updates, { category: "__proto__", q }).filtered, updates);
  }
  assert.equal(filterUpdates(updates, { q: ".*" }).matchCount, 0);
  assert.equal(filterUpdates(updates, { q: "火".repeat(70) }).query.length, 64);
  assert.equal(filterUpdates(updates, { q: "混元  \t  透明" }).query, "混元 透明");
  assert.deepEqual(filterUpdates([], { q: "Gemini" }).filtered, []);
});

test("each short announcement visible on the home page is searchable verbatim", () => {
  for (const item of updates.filter(entry => entry.teaser)) {
    assert.ok(filterUpdates(updates, { q: item.teaser }).filtered.includes(item), item.id);
  }
});

test("the front page uses the latest three curated headlines and leaves older ones searchable", () => {
  const entries = ["one", "two", "three", "four", "five"].map((id, i) => ({
    ...first, id, announced: "2026-12-1" + i, teaser: i === 3 ? undefined : "消息 " + id,
  }));
  const reviewed = at(entries);
  assert.deepEqual(homeUpdates(reviewed).map(row => row.id), ["five", "three", "two"]);
  assert.deepEqual(homeUpdates(reviewed.slice(-1)).map(row => row.id), ["one"]);
  assert.deepEqual(homeUpdates([]), []);
  assert.deepEqual(filterUpdates(reviewed, { q: "消息 one" }).filtered.map(row => row.id), ["one"]);
});

test("new model names and their on-screen demos can be found in both scripts", () => {
  for (const [id, phrases] of [
    ["kimi-winter-park", ["月之暗面 乐园", "Moonshot K3.2", "官方 Blender 录屏", "越过灯火长廊"]],
    ["kling-45-bailian", ["可灵 4.5", "Kling4.5", "快手 样片"]],
    ["happyshrimp-2", ["阿里 音乐编辑", "HappyShrimp 2"]],
    ["happyoyster-15", ["百炼 拾取", "Alibaba 世界模型"]],
  ]) {
    for (const q of phrases) {
      assert.ok(filterUpdates(updates, { q }).filtered.some(entry => entry.id === id), q);
    }
  }
});
