import { z } from "zod";
import { modelUpdates, reviewedThrough } from "../content/model-updates.js";
import { topicPath } from "../content/output-topics.js";
import { beijingDate } from "./editorial-schema.mjs";
import { link, local, source, validCues, videoCues } from "./showcase-schema.mjs";

export const categories = { visual: "图像与视频", voice: "声音与语音", tools: "编程与工具" };

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z\d]+(?:-[a-z\d]+)*$/);
const demo = z.object({
  title: text, kind: text,
  video: z.object({
    label: text, poster: local, src: link, duration: z.number().positive(),
    silent: z.boolean().optional(), aspect: z.literal("16 / 9"),
    cues: videoCues.optional(),
  }).refine(validCues),
});
const record = z.object({
  id: slug, category: z.enum(Object.keys(categories)), announced: z.string().date().or(z.string().datetime({ offset: true })),
  provider: text, title: text, teaser: text.optional(), headline: text, summary: text, access: text,
  source, detail: source.optional(), demo: demo.optional(), related: z.array(slug).optional(),
});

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
      return [{ id, title: item.title, role: item.role, url: topicPath(item.topic) + "#" + id,
        cover: item.video?.poster ?? item.experience?.cover, width: item.experience?.coverWidth }];
    });
    published.push({ ...update, date, announced, examples });
  }
  return published.sort((a, b) => b.date.localeCompare(a.date));
}

export const shortDate = date => date.slice(5).replace("-", "/");
export const updatePath = id => "/updates#" + id;

// Keep older teasers searchable even when newer picks take their place.
export const homeUpdates = entries => entries.filter(entry => entry.teaser).slice(0, 3);

const providerNames = {
  Google: "谷歌",
  "腾讯混元": "Tencent Hunyuan",
  "字节跳动": "ByteDance 豆包",
  "Black Forest Labs": "黑森林 BFL",
  DeepSeek: "深度求索",
  "月之暗面": "Moonshot AI",
  "快手可灵": "Kuaishou Kling",
  "阿里云百炼": "Alibaba Cloud Bailian",
};

// Keep the original query in the form. Only fold punctuation and width for matching.
const searchKey = value => value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

export function filterUpdates(entries, { category, q } = {}) {
  const active = typeof category === "string" && Object.hasOwn(categories, category) ? category : "all";
  const query = typeof q === "string" ? [...q.trim()].slice(0, 64).join("").replace(/\s+/g, " ") : "";
  const terms = query.split(" ").map(searchKey).filter(Boolean);
  const matches = !query ? entries : entries.filter(entry => {
    const { provider, title, headline, summary, access, demo, examples } = entry;
    const fields = [provider, providerNames[provider], title, categories[entry.category],
      entry.teaser, headline, summary, access, demo?.title, demo?.kind, ...(demo?.video.cues ?? []).map(cue => cue.label),
      ...examples.map(example => example.title)];
    const index = fields.filter(Boolean).map(searchKey).join(" ");
    return terms.length > 0 && terms.every(term => index.includes(term));
  });
  const filtered = active === "all" ? matches : matches.filter(entry => entry.category === active);
  return { active, query, filtered, matchCount: matches.length };
}

export function filterPath(category, query = "") {
  const params = new URLSearchParams();
  if (category !== "all") params.set("category", category);
  if (query) params.set("q", query);
  return "/updates" + (params.size ? "?" + params.toString() : "");
}
