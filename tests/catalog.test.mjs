import assert from "node:assert/strict";
import { stat } from "node:fs/promises";
import test from "node:test";
import { catalogSelection, homeSelection, homeSlots } from "../content/showcase/selection.js";
import { outputTopics } from "../content/output-topics.js";
import { readOutputTopics, resolveHomeSlots, selectCatalog } from "../lib/output-catalog.js";
import { galleryImage, smallImage, thumbnail } from "../lib/preview-assets.js";

const topics = await readOutputTopics();
const works = topics.flatMap(topic => topic.items);
const names = items => items.map(item => item.id);
const get = id => structuredClone(works.find(item => item.id === id));
const ids = items => selectCatalog(items).flatMap(topic => names(topic.items));

test("every reviewed work resolves once, and home order is independent", () => {
  assert.deepEqual(topics.map(t => t.slug), outputTopics.map(t => t.slug));
  for (const { slug, items, homeItems } of topics) {
    assert.deepEqual(names(items), catalogSelection[slug], slug + " has missing or duplicate work");
    assert.deepEqual(names(homeItems), homeSelection[slug], slug + " has an invalid home entry");
    for (const item of homeItems) assert.ok(items.includes(item));
  }
  assert.equal(new Set(names(works)).size, works.length);
  const shuffled = selectCatalog(works.toReversed(), catalogSelection, { creative: ["typed-page", "shuiyue", "konbini"] });
  assert.deepEqual(names(shuffled.find(t => t.slug === "creative").homeItems), ["typed-page", "shuiyue"]);
  assert.deepEqual(shuffled.find(t => t.slug === "software").homeItems, []);
});

test("adding a candidate, conflicting ID or invalid citation cannot change an approved work", () => {
  const first = get("shuiyue");
  const extra = { ...first, id: "candidate", source: { label: "原作", url: "https://example.org/" } };
  assert.deepEqual(ids([extra, first]), [first.id]);
  assert.deepEqual(ids([first, { ...extra, id: first.id }]), []);
  assert.deepEqual(ids([{ ...first, topic: "software" }]), []);
  for (const url of ["", "https://", "javascript:void(0)", "http://example.org/"]) {
    assert.deepEqual(ids([{ ...first, source: { label: "来源", url } }]), [], url);
  }
  const other = get("cloud-lab");
  other.source.url = first.source.url + "?utm_campaign=other";
  assert.deepEqual(ids([first, other]), [first.id]);
});

test("a future date is evaluated at midnight in Beijing", () => {
  const item = { ...get("konbini"), date: "2030-06-10" };
  const at = time => selectCatalog([item], catalogSelection, homeSelection, new Date(time));
  assert.equal(at("2030-06-09T15:59:59Z").length, 0);
  assert.equal(at("2030-06-09T16:00:00Z").length, 1);
  item.date = "2030-02-30";
  assert.deepEqual(ids([item]), []);
});

test("incomplete visual, sound and interactive samples stay out of both surfaces", () => {
  const defects = [
    ["subway-platform", work => { delete work.images[0].width; }],
    ["red-cliffs-snow", work => { work.comparison.after = work.comparison.before; }],
    ["nari-album", work => { delete work.restoration.before.src; }],
    ["volcanic-surf", work => { delete work.video.poster; }],
    ["volcanic-surf", work => { work.video.cues[1].at = work.video.duration; }],
    ["black-sand", work => { work.video.cues.reverse(); }],
    ["flashvsr-long-table", work => { delete work.video.pair; }],
    ["yue-last-train", work => { work.tracks[1].duration += 2; }],
    ["yue-last-train", work => { work.cues.push({ at: 50, label: "超出片段" }); }],
    ["flute-dialogue", work => { work.tracks[1].src = work.tracks[0].src; }],
    ["suno-jealousy", work => { work.audio.peaks = []; }],
    ["konbini", work => { work.experience.hint = " "; }],
    ["exosphere", work => { work.experience.worlds[0].url = ""; }],
    ["cloud-lab", work => { delete work.credit.url; }],
  ];
  for (const [id, breakWork] of defects) {
    const work = get(id);
    breakWork(work);
    assert.deepEqual(selectCatalog([work]), [], id);
  }
});

async function bytes(path) {
  const asset = await stat(new URL("../public" + path, import.meta.url));
  assert.ok(asset.isFile() && asset.size > 0, path);
  return asset.size;
}

test("every generated preview exists, and selectors use small independent thumbnails", async () => {
  const thumbnails = new Set();
  const covers = new Set();
  const responsive = new Set();
  for (const work of works) {
    if (work.images) {
      const image = galleryImage(work.id);
      assert.notEqual(image, work.images[0].src);
      responsive.add(image);
      thumbnails.add(thumbnail(image));
    }
    const experience = work.experience;
    if (experience?.cover) covers.add(experience.cover);
    if (experience?.coverWidth) responsive.add(experience.cover);
    if (work.topic === "creative" && homeSelection.creative.includes(work.id)) {
      thumbnails.add(thumbnail(experience.cover ?? experience.worlds[0].cover));
    }
    for (const world of experience?.worlds ?? []) {
      covers.add(world.cover);
      thumbnails.add(thumbnail(world.cover));
    }
  }
  for (const path of responsive) {
    covers.add(path);
    assert.ok(await bytes(smallImage(path)) < await bytes(path), path);
  }
  for (const path of covers) await bytes(path);
  for (const path of thumbnails) {
    assert.match(path, /^\/preview\/.+-thumb\.webp$/);
    assert.ok(await bytes(path) < 16 * 1024, path + " exceeds the thumbnail budget");
  }
});

test("separate anchored films on one source page survive, repeated files and anchors do not", () => {
  const a = get("kling-lantern");
  const b = get("kling-post");
  assert.deepEqual(ids([a, b]), [a.id, b.id]);
  assert.deepEqual(ids([a, { ...b, source: a.source }]), [a.id]);
  assert.deepEqual(ids([a, { ...b, video: a.video }]), [a.id]);
});

test("each home position requires its chosen work even when the topic is reordered", () => {
  const current = resolveHomeSlots(topics);
  const reversed = resolveHomeSlots(topics.toReversed().map(topic => ({
    ...topic, homeItems: topic.homeItems.toReversed(),
  })));
  assert.deepEqual(reversed, current);
  assert.equal(new Set(Object.values(current)).size, Object.keys(homeSlots).length);
  for (const [slot, [topic, id]] of Object.entries(homeSlots)) {
    assert.equal(current[slot]?.topic, topic, slot);
    assert.equal(current[slot]?.id, id, slot);
    const partial = resolveHomeSlots(selectCatalog(works.filter(work => work.id !== id)));
    assert.equal(partial[slot], undefined, slot + " must stay vacant");
  }
  assert.ok(current.photograph.images[0].width);
  assert.ok(current.studio.experience.worlds.length > 1);
  assert.ok(current.edit.comparison);
  assert.ok(current.restoration.video.pair);
  for (const item of [current.feature, current.motion]) {
    assert.ok(item.tagline);
    assert.equal(item.video.cues.filter(cue => cue.featured).length, 1);
    assert.ok(item.video.cues.find(cue => cue.featured).at < item.video.duration);
  }
});
