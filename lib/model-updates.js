import { z } from "zod";
import { homeUpdateIds, modelUpdates, reviewedThrough } from "../content/model-updates.js";
import { topicPath } from "../content/output-topics.js";
import { beijingDate } from "./editorial-schema.mjs";
import { link, local, source, validCues, videoCues } from "./showcase-schema.mjs";

export const categories = { visual: "图像与视频", voice: "声音与语音", tools: "编程与工具" };

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z\d]+(?:-[a-z\d]+)*$/);
const demoLabel = z.object({ title: text, kind: text });
const picture = z.object({ src: local, alt: text });
const videoDemo = demoLabel.extend({
  video: z.object({
    label: text, poster: local, src: link, duration: z.number().positive(),
    silent: z.boolean().optional(), aspect: z.enum(["16 / 9", "9 / 16"]), frameRate: z.number().positive().optional(),
    references: z.array(picture).length(3).refine(images => new Set(images.map(image => image.src)).size === 3).optional(),
    cues: videoCues.optional(),
  }).refine(validCues).refine(({ references, aspect, frameRate }) => !references || (aspect === "9 / 16" && !!frameRate)),
});
const frameDemo = demoLabel.extend({
  frames: z.object({
    src: local,
    times: z.array(z.string().regex(/^\d{2}:[0-5]\d:[0-5]\d$/)).length(4)
      .refine(times => times.every((time, i) => i === 0 || time > times[i - 1])),
  }),
});
const trialDemo = demoLabel.extend({
  trial: z.object({
    official: source, access: source, otherTest: source, availability: text,
    tasks: z.array(z.object({ label: text, seconds: z.number().positive(), result: text, timing: text.optional() }))
      .min(1).refine(rows => new Set(rows.map(row => row.label)).size === rows.length),
  }),
});
const referenceDemo = demoLabel.extend({
  study: z.object({ cover: picture, reference: picture, original: source })
    .refine(({ cover, reference }) => cover.src !== reference.src),
});
const reportDemo = demoLabel.extend({
  report: z.object({
    image: picture,
    stats: z.array(z.object({ label: text, value: text })).length(3)
      .refine(rows => new Set(rows.map(row => row.label)).size === rows.length),
  }),
});
const filmDemo = demoLabel.extend({
  film: z.object({ poster: local, duration: z.string().regex(/^\d{2}:[0-5]\d$/), platform: text, model: text }),
});
const pairDemo = demoLabel.extend({
  pair: z.object({
    clips: z.array(z.object({ label: text, src: link, poster: local })).length(2)
      .refine(([a, b]) => Boolean(a && b && a.src !== b.src && a.label !== b.label && a.poster !== b.poster)),
    duration: z.number().positive(),
    cues: z.array(z.object({ at: z.number().nonnegative(), label: text })).min(1),
  }).refine(validCues),
});
const distinctImages = images => new Set(images.map(item => item.src)).size === images.length;
const cutFrame = picture.extend({ label: text, at: z.number().nonnegative() }).strict();
const cutDemo = demoLabel.extend({
  cut: z.object({
    kept: z.number().positive(), replaced: z.number().positive(),
    before: cutFrame, after: cutFrame,
  }).strict().refine(({ kept, replaced, before, after }) =>
    before.src !== after.src && before.label !== after.label &&
    before.at >= kept && after.at >= kept && after.at < kept + replaced),
});
const scenes = z.array(picture.extend({ title: text, category: text, cue: text,
  duration: z.number().int().positive() })).min(2).max(4).refine(distinctImages);
const layers = z.array(picture.extend({ title: text })).min(1).max(4).refine(distinctImages);
const demo = z.union([
  videoDemo.strict(), frameDemo.strict(), referenceDemo.strict(), trialDemo.strict(),
  reportDemo.strict(), filmDemo.strict(), pairDemo.strict(), cutDemo.strict(),
  demoLabel.extend({ clip: slug }).strict(), demoLabel.extend({ page: picture }).strict(),
  demoLabel.extend({ scenes, model: text, inputs: z.array(z.object({
    name: text, maximum: z.number().int().positive(), unit: text,
  })).min(1).optional() }).strict(), demoLabel.extend({ layers, model: text }).strict(),
]);
const record = z.object({
  id: slug, category: z.enum(Object.keys(categories)), announced: z.string().date().or(z.string().datetime({ offset: true })),
  provider: text, title: text, teaser: text.optional(), headline: text, summary: text, access: text,
  aliases: z.array(text).optional(), collapsedPreview: text.optional(),
  spotlight: z.enum(["clip", "video", "scenes", "layers"]).optional(),
  source, detail: source.optional(), demo: demo.optional(), related: z.array(slug).optional(), followUp: slug.optional(),
}).refine(row => !row.spotlight || row.demo?.[row.spotlight])
  .refine(row => !row.demo?.clip || row.related?.includes(row.demo.clip));

export function readUpdates(topics, now = new Date(), entries = modelUpdates) {
  const today = beijingDate(now);
  const cutoff = reviewedThrough <= today ? reviewedThrough : today;
  const works = new Map(topics.flatMap(topic => topic.items.map(item => [item.id, item])));
  const seen = new Set();
  const duplicates = new Set();
  for (const entry of entries) {
    if (!entry?.id) continue;
    if (seen.has(entry.id)) duplicates.add(entry.id);
    seen.add(entry.id);
  }
  const published = [];
  for (const entry of entries) {
    const parsed = record.safeParse(entry);
    if (!parsed.success || duplicates.has(entry.id)) continue;
    const { announced, related = [], ...update } = parsed.data;
    const timestamp = announced.length > 10 ? new Date(announced) : null;
    if (timestamp && (Number.isNaN(timestamp.getTime()) || timestamp > now)) continue;
    const date = timestamp ? beijingDate(timestamp) : announced;
    if (date > cutoff) continue;
    const examples = [...new Set(related)].flatMap(id => {
      const item = works.get(id);
      if (!item) return [];
      return [{ id, title: item.title, role: item.role, topic: item.topic, duration: item.video?.duration,
        url: topicPath(item.topic) + "#" + id,
        cover: item.video?.poster ?? item.experience?.cover, width: item.experience?.coverWidth }];
    });
    // A catalog clip has one source of truth, including the poster and chapter
    // marks. Withdrawing the work must also remove the embedded player.
    if (update.demo?.clip) {
      const work = works.get(update.demo.clip);
      if (work?.section === "generated-clips" && work.video) {
        update.demo = { ...update.demo, title: work.title, video: work.video };
      } else {
        delete update.demo;
      }
    }
    published.push({ ...update, date, announced, examples });
  }
  // Older shared announcements can point to a later test. Keep one copy of
  // the player and use a full path so the link also works from filtered lists.
  const byId = new Map(published.map(entry => [entry.id, entry]));
  for (const entry of published) {
    const next = byId.get(entry.followUp);
    if (next && next !== entry && next.demo) {
      entry.testLink = { url: updatePath(next.id), label: next.teaser ?? next.title,
        inNotes: Boolean(next.collapsedPreview), examples: next.examples };
    }
  }
  return published.sort((a, b) => b.date.localeCompare(a.date));
}

export const shortDate = date => date.slice(5).replace("-", "/");
export const updatePath = id => "/updates#" + id;

// Keep older teasers searchable even when newer picks take their place.
export function homeUpdates(entries) {
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  return homeUpdateIds.map(id => byId.get(id)).filter(entry => entry?.teaser && !entry.collapsedPreview);
}

// Editors opt a real output into one format. Newer eligible examples replace
// older ones independently of the order of the announcement file.
export function homeSpotlights(entries) {
  const result = {};
  for (const row of entries) {
    const slot = row.spotlight;
    if (row.collapsedPreview || !slot || !row.demo?.[slot]) continue;
    const current = result[slot];
    if (!current || row.date > current.date ||
        (row.date === current.date && row.announced > current.announced)) result[slot] = row;
  }
  return result;
}

const providerNames = {
  Google: "谷歌",
  "腾讯混元": "Tencent Hunyuan",
  "字节跳动": "ByteDance 豆包",
  "Black Forest Labs": "黑森林 BFL",
  DeepSeek: "深度求索",
  "月之暗面": "Moonshot AI",
  "快手可灵": "Kuaishou Kling",
  "阿里云百炼": "Alibaba Cloud Bailian",
  "蚂蚁集团": "Ant Group inclusionAI",
  "蚂蚁数科": "Ant Digital Technologies inclusionAI",
};

// Keep the original query in the form. Only fold punctuation and width for matching.
const searchKey = value => value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

export function hasPreview(entry) {
  return Boolean(entry.demo || entry.examples.length);
}

export function filterUpdates(entries, { category, q, range, media } = {}, now = new Date()) {
  const active = typeof category === "string" && Object.hasOwn(categories, category) ? category : "all";
  const query = typeof q === "string" ? [...q.trim()].slice(0, 64).join("").replace(/\s+/g, " ") : "";
  const recent = range === "week";
  const withMedia = media === "1";
  // Count today and six preceding calendar days, independent of server time zone.
  const today = beijingDate(now);
  const firstDay = new Date(today);
  firstDay.setUTCDate(firstDay.getUTCDate() - 6);
  const since = firstDay.toISOString().slice(0, 10);
  const terms = query.split(" ").map(searchKey).filter(Boolean);
  const matches = !query ? entries : entries.filter(entry => {
    const { provider, title, headline, summary, access, demo, examples } = entry;
    const fields = [provider, providerNames[provider], title, ...(entry.aliases ?? []), categories[entry.category],
      entry.teaser, headline, summary, access, demo?.title, demo?.kind, ...(demo?.video?.cues ?? []).map(cue => cue.label),
      ...(demo?.frames?.times ?? []),
      demo?.study?.cover.alt, demo?.study?.reference.alt,
      demo?.page?.alt, demo?.report?.image.alt, demo?.film?.model, demo?.film?.platform,
      demo?.cut?.before.alt, demo?.cut?.after.alt,
      demo?.cut && "保留前 " + demo.cut.kept + " 秒 补拍 " + demo.cut.replaced + " 秒",
      ...(demo?.layers ?? []).flatMap(image => [image.title, image.alt]),
      ...(demo?.scenes ?? []).flatMap(scene => [scene.category, scene.title, scene.alt, scene.cue]),
      demo?.inputs && demo.inputs.reduce((n, type) => n + type.maximum, 0) + " 份参考素材",
      ...(demo?.report?.stats ?? []).map(stat => stat.value),
      ...(demo?.pair?.clips ?? []).map(clip => clip.label), ...(demo?.pair?.cues ?? []).map(cue => cue.label),
      ...(demo?.video?.references ?? []).map(image => image.alt),
      demo?.trial?.availability, ...(demo?.trial?.tasks ?? []).flatMap(task => [task.label, task.result, task.timing]),
      ...examples.map(example => example.title)];
    const index = fields.filter(Boolean).map(searchKey).join(" ");
    return terms.length > 0 && terms.every(term => index.includes(term));
  });
  const scoped = matches.filter(entry =>
    (!recent || (entry.date >= since && entry.date <= today)) && (!withMedia || hasPreview(entry)));
  const filtered = active === "all" ? scoped : scoped.filter(entry => entry.category === active);
  return { active, query, recent, withMedia, filtered, matchCount: scoped.length, totalMatches: matches.length };
}

export function filterPath(category, query = "", { recent, withMedia } = {}) {
  const params = new URLSearchParams();
  if (category !== "all") params.set("category", category);
  if (query) params.set("q", query);
  if (recent) params.set("range", "week");
  if (withMedia) params.set("media", "1");
  return "/updates" + (params.size ? "?" + params.toString() : "");
}
