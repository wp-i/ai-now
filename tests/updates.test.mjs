import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import { modelUpdates, reviewedThrough } from "../content/model-updates.js";
import { readUpdates, categories, filterPath, filterUpdates, homeUpdates, homeSpotlights, updatePath } from "../lib/model-updates.js";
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
      const { study, video, frames, report, pair, film, page, layers, scenes, cut } = item.demo;
      const paths = study ? [study.cover.src, study.reference.src] :
        video ? [video.poster, ...(video.references ?? []).map(image => image.src)] : frames ? [frames.src] : [];
      paths.push(...[report?.image.src, film?.poster, page?.src, cut?.before.src, cut?.after.src].filter(Boolean),
        ...(pair?.clips ?? []).map(clip => clip.poster), ...(scenes ?? layers ?? []).map(image => image.src));
      for (const path of paths) {
        const file = new URL("../public" + path, import.meta.url);
        assert.ok((await stat(file)).size > 0, path);
      }
    }
  }
});

test("latest reviewed output for each home format wins, independent of source order", () => {
  const current = homeSpotlights(updates);
  assert.deepEqual(homeSpotlights(updates.toReversed()), current);
  assert.equal(current.layers.id, "qwen-image-35");
  assert.equal(current.scenes.id, "magi-25");
  assert.equal(current.scenes.demo.scenes[0].title, "水墨赶集");
  assert.equal(current.pair, undefined);
  assert.equal(current.scenes.demo.inputs.reduce((n, row) => n + row.maximum, 0), 70);
  assert.equal(current.clip.demo.video, topics.find(t => t.slug === "video").items.find(w => w.id === "kling-duel").video);
  const row = modelUpdates.find(e => e.id === current.scenes.id);
  const older = { ...row, id: "earlier", announced: "2026-12-16" };
  const future = { ...row, id: "tomorrow", announced: "2099-01-01" };
  assert.equal(homeSpotlights(at([older, row, future])).scenes.id, row.id);
  assert.equal(homeSpotlights(at([future, older])).scenes.id, older.id);
  assert.equal(homeSpotlights(readUpdates([], reviewAt)).clip, undefined);
  assert.equal(homeSpotlights([]).scenes, undefined);
});

test("collapsed examples stay searchable and off both home selections", () => {
  const extra = updates.filter(entry => entry.collapsedPreview);
  assert.deepEqual(extra.map(row => row.id).sort(), ["fight-comparison", "kling-feature-film", "magi-retake"]);
  for (const entry of extra) {
    assert.ok(entry.demo);
    assert.ok(filterUpdates(updates, { q: entry.title }).filtered.some(row => row.id === entry.id));
  }
  const folded = updates.map(row => ({ ...row, collapsedPreview: "参考图" }));
  assert.deepEqual(homeUpdates(folded), []);
  assert.deepEqual(homeSpotlights(folded), {});
});

test("README uses the home screenshot and its local references resolve", async () => {
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  assert.deepEqual(Array.from(readme.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g), m => m[1]),
    ["public/preview/ai-yesterday-desktop.jpg"]);
  for (const path of ["../README.md", "../docs/sources.md"]) {
    const doc = new URL(path, import.meta.url);
    const markdown = await readFile(doc, "utf8");
    for (const [, ref] of markdown.matchAll(/\]\((?!https?:|#)([^)#]+)/g)) {
      assert.ok((await stat(new URL(ref, doc))).isFile(), ref);
    }
  }
});

test("the retake keeps two separate timecodes and its announcement points to the published experiment", () => {
  const entry = modelUpdates.find(item => item.id === "magi-retake");
  const { before, after, kept, replaced } = entry.demo.cut;
  assert.deepEqual([before.at, after.at, kept, replaced], [16.3, 17, 13, 8]);
  const launch = modelUpdates.find(item => item.id === "magi-25");
  const early = new Date(Date.parse(entry.announced) - 1);
  assert.equal(at([launch, entry], early)[0].testLink, undefined);
  assert.equal(at([launch, entry])[1].testLink.url, updatePath(entry.id));
  assert.equal(at([launch, entry])[1].testLink.inNotes, true);
  for (const q of ["嚼空气", "吃面", "Codex 重拍", "试镜", "补拍 8 秒"]) {
    assert.ok(filterUpdates(updates, { q, media: "1" }).filtered.some(row => row.id === entry.id), q);
  }
});

test("the report stays distinct from the playable film and the comparison stays tied to MAGI-2", () => {
  const matches = q => filterUpdates(updates, { q, media: "1" }).filtered;
  const [report] = matches("鬼灭之刃 1519 103 分钟");
  assert.ok(report.demo.report);
  assert.equal(report.demo.video, undefined);
  assert.deepEqual(report.examples.map(row => row.id), ["kling-duel"]);
  assert.deepEqual(matches("过肩摔")[0].demo.pair.clips.map(c => c.label), ["可灵 4.5", "MAGI-2"]);
  assert.equal(matches("可灵 4.5 天下第一刀")[0].demo.film.duration, "04:51");
  assert.equal(matches("水墨赶集")[0].id, "magi-25");
  assert.equal(matches("千问 光环")[0].id, "qwen-image-35");
});

test("broken media, repeated inputs and out-of-range comparison cues cannot be selected", () => {
  for (const [id, change] of [
    ["fight-comparison", d => { d.pair.clips.pop(); }],
    ["fight-comparison", d => { d.pair.clips[0].src = d.pair.clips[1].src; }],
    ["fight-comparison", d => { d.pair.cues[1].at = d.pair.duration; }],
    ["kling-feature-film", d => { delete d.report.image; }],
    ["kling-first-blade", d => { d.film.duration = "3:99"; }],
    ["qwen-image-35", d => { d.layers[0].src = d.layers[1].src; }],
    ["magi-25", d => { d.scenes[1].src = "ignore"; }],
    ["magi-retake", d => { d.cut.before.src = d.cut.after.src; }],
    ["magi-retake", d => { d.cut.before.at = d.cut.kept - 0.1; }],
    ["magi-retake", d => { d.cut.after.at = d.cut.kept + d.cut.replaced; }],
    ["magi-retake", d => { d.cut.after.src = "https://example.org/frame.jpg"; }],
  ]) {
    const copy = structuredClone(modelUpdates.find(item => item.id === id));
    change(copy.demo);
    assert.deepEqual(at([copy]), []);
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
  const entry = structuredClone(modelUpdates.find(row => row.demo?.video?.cues));
  entry.demo.video.cues[0].at = Math.ceil(entry.demo.video.duration);
  assert.deepEqual(at([entry]), []);
});

test("the earlier Kling announcement links only to reviewed tests and available examples", () => {
  const older = modelUpdates.find(row => row.id === "kling-45-bailian");
  const current = modelUpdates.find(row => row.id === "kling-45-refs");
  assert.equal(at([older])[0].testLink, undefined);
  const linked = at([older, current]).find(row => row.id === older.id);
  assert.equal(linked.testLink.url, "/updates#kling-45-refs");
  assert.equal(linked.testLink.examples[0].url, "/topics/video#kling-raincoat");
  assert.deepEqual(readUpdates([], reviewAt, [older, current])[1].testLink.examples, []);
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

test("home picks keep editorial order and skip unavailable entries without hiding older stories", () => {
  const ids = ["dt-ocr-10", "chatgpt-skydive", "kimi-winter-park"];
  assert.deepEqual(homeUpdates(updates.toReversed()).map(row => row.id), ids);
  assert.deepEqual(homeUpdates(updates.filter(row => row.id !== ids[0])).map(row => row.id), ids.slice(1));
  assert.deepEqual(homeUpdates([]), []);
  assert.equal(filterUpdates(updates, { q: "Duo 的三小时画面对照" }).filtered[0].id, "duo-12");
});

test("portrait video references and desktop trials require usable inputs and unambiguous results", () => {
  const kling = modelUpdates.find(row => row.id === "kling-45-refs");
  const trial = modelUpdates.find(row => row.id === "chatgpt-skydive");
  assert.equal(at([kling])[0].examples[0].id, "kling-raincoat");
  assert.deepEqual(at([trial])[0].demo.trial.tasks.map(task => task.seconds), [18, 12, 11, 11, 10]);
  for (const [row, change] of [
    [kling, d => d.video.references.pop()],
    [kling, d => { d.video.references[2] = d.video.references[1]; }],
    [kling, d => { d.video.aspect = "16 / 9"; }],
    [kling, d => { delete d.video.frameRate; }],
    [trial, d => { d.trial.tasks[0].seconds = 0; }],
    [trial, d => { d.trial.tasks[0].label = d.trial.tasks[1].label; }],
    [trial, d => { d.trial.official.url = "javascript:alert()"; }],
  ]) {
    const copy = structuredClone(row);
    change(copy.demo);
    assert.deepEqual(at([copy]), []);
  }
});

test("new model names and their on-screen demos can be found in both scripts", () => {
  for (const [id, phrases] of [
    ["magi-2", ["MAGI 2", "巨花世界", "Sand AI 参考拼图", "蓝头巾 石凳", "vLLM Omni", "百合山谷"]],
    ["kling-45-refs", ["Kling4.5", "可灵 三图", "门边的红伞", "蓝围巾", "AURA DROP"]],
    ["chatgpt-skydive", ["ChatGPT Skydive", "chat skydive", "电脑操作", "整理文件", "计算未税价", "模拟发票", "Windows 实测", "读表自测", "Skydive 试用"]],
    ["dt-ocr-10", ["DT OCR", "蚂蚁数科 表格", "公式识别", "扫描件", "Ant Digital PDF"]],
    ["duo-12", ["Duo v1.2", "蚂蚁 全双工", "三小时对照", "02:23:54"]],
    ["ling-33-flash", ["百灵3.3", "Ling-3.3-flash", "蚂蚁百灵", "inclusionAI 视频理解"]],
    ["hy-41-flash", ["混元4.1", "Hy4.1-flash", "腾讯 INT4", "Hunyuan 4.1"]],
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

test("a reference comparison requires two distinct local images, descriptions and a public original", () => {
  const entry = modelUpdates.find(x => x.demo?.study);
  const { study } = entry.demo;
  const withStudy = change => at([{ ...entry, demo: { ...entry.demo, study: { ...study, ...change } } }]);
  assert.equal(withStudy({}).length, 1);
  for (const change of [
    { cover: undefined }, { reference: study.cover }, { original: undefined },
    { reference: { ...study.reference, alt: "" } },
    { cover: { ...study.cover, src: "https://example.org/unverified.jpg" } },
    { original: { label: "官网", url: "http://example.org" } },
  ]) assert.deepEqual(withStudy(change), []);
});

test("frame studies match the four published times and reject incomplete or ambiguous media", async () => {
  const row = modelUpdates.find(entry => entry.id === "duo-12");
  const { src, times } = row.demo.frames;
  const original = await readFile(new URL("../public" + src, import.meta.url), "utf8");
  assert.match(original, /viewBox="0 0 832 260"/);
  assert.deepEqual([...original.matchAll(/<text [^>]*>([\d:]+)<\/text>/g)].map(m => m[1]), times);
  const atTimes = times => at([{ ...row, demo: { ...row.demo, frames: { src, times } } }]);
  assert.deepEqual(atTimes(times.slice(1)), []);
  assert.deepEqual(atTimes(times.toReversed()), []);
  assert.deepEqual(atTimes(times.with(2, times[1])), []);
  assert.deepEqual(atTimes(times.with(3, "03:61:12")), []);
  const video = modelUpdates.find(entry => entry.demo?.video).demo.video;
  assert.deepEqual(at([{ ...row, demo: { ...row.demo, video } }]), []);
});

test("seven calendar days include Beijing today and change at local midnight", () => {
  const entries = ["2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]
    .map(date => ({ ...searchSamples[0], date }));
  const week = time => filterUpdates(entries, { range: "week" }, new Date(time)).filtered.map(row => row.date);
  assert.deepEqual(week("2026-12-31T15:59:59Z"), ["2026-12-25", "2026-12-26", "2026-12-31"]);
  assert.deepEqual(week("2026-12-31T16:00:00Z"), ["2026-12-26", "2026-12-31", "2027-01-01"]);
  assert.deepEqual(week("2027-01-08T00:00:00Z"), []);
});

test("an announcement only qualifies as a preview while its demo or published work is present", () => {
  const params = { media: "1" };
  const all = filterUpdates(updates, params).filtered;
  assert.ok(all.some(row => row.demo));
  assert.ok(all.some(row => row.examples.length));
  assert.deepEqual(all, updates.filter(row => row.demo || row.examples.length));
  const removed = readUpdates([], reviewAt);
  assert.deepEqual(filterUpdates(removed, params).filtered, removed.filter(row => row.demo));
  assert.deepEqual(filterUpdates(updates, { media: ["1", "0"], range: ["week"] }).filtered, updates);
});

test("scope, active category and query round-trip and support useful empty states", () => {
  const fields = { recent: true, withMedia: true };
  const href = filterPath("voice", "谷歌", fields);
  const params = Object.fromEntries(new URL(href, "https://example.org").searchParams);
  assert.deepEqual(params, { category: "voice", q: "谷歌", range: "week", media: "1" });
  const entries = searchSamples.map(row => ({ ...row, date: "2026-12-25" }));
  const when = new Date("2026-12-28T00:00:00Z");
  const result = filterUpdates(entries, params, when);
  assert.deepEqual(result.filtered.map(row => row.title), ["Gemini Live"]);
  assert.equal(result.totalMatches, 2);
  const other = filterUpdates(entries, { ...params, category: "visual" }, when);
  assert.equal(other.filtered.length, 0);
  assert.equal(other.matchCount, 1);
  const empty = filterUpdates(entries, { ...params, q: "混元" }, when);
  assert.equal(empty.matchCount, 0);
  assert.equal(empty.totalMatches, 1);
  assert.equal(filterPath("all", "", fields), "/updates?range=week&media=1");
});
