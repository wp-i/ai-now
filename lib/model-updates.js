import { z } from "zod";
import { modelUpdates, reviewedThrough } from "../content/model-updates.js";
import { topicPath } from "../content/output-topics.js";
import { beijingDate } from "./editorial-schema.mjs";
import { link, local, source, validCues, videoCues } from "./showcase-schema.mjs";

export const categories = { visual: "图像与视频", voice: "语音对话", tools: "编程与工具" };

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
