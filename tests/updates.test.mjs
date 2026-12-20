import assert from "node:assert/strict";
import { stat } from "node:fs/promises";
import test from "node:test";
import { modelUpdates, reviewedThrough } from "../content/model-updates.js";
import { readUpdates, categories, updatePath } from "../lib/model-updates.js";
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
  assert.equal(updates.filter(row => row.teaser).length, 3);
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
