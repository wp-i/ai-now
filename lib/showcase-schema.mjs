import { z } from "zod";

// This is the minimum a visitor needs in order to use a published sample.
// Editorial judgment and a deliberate ID in the selection are still required.
const text = z.string().trim().min(1);
export const link = z.string().url().refine(value => {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password;
});
export const local = z.string().regex(/^\/[a-z\d-]+\/[a-z\d._-]+$/i);
const mediaUrl = local.or(link);
export const source = z.object({ label: text, url: link });
const pixels = z.number().int().positive();
const size = { width: pixels, height: pixels };
const image = z.object({ src: mediaUrl, alt: text, ...size });
const labels = { beforeLabel: text, afterLabel: text };
const sample = z.object({
  src: local, label: text, duration: z.number().positive(),
  peaks: z.array(z.number().min(0).max(100)).min(1),
});
const sound = z.object({
  cues: z.array(z.object({ at: z.number().nonnegative(), label: text })).min(1),
  tracks: z.array(sample).min(2).optional(), audio: sample.optional(),
}).refine(({ tracks, audio, cues }) => {
  if (Boolean(tracks) === Boolean(audio)) return false;
  const files = tracks ?? [audio];
  return new Set(files.map(file => file.src)).size === files.length &&
    files.every(file => Math.abs(file.duration - files[0].duration) < .1 &&
      cues.every(cue => cue.at < file.duration));
});
const interaction = z.object({
  url: link, hint: text, action: text,
  cover: local.optional(), alt: text.optional(),
  worlds: z.array(z.object({ label: text, url: link, cover: local })).min(1).optional(),
}).refine(value => value.worlds || (value.cover && value.alt));

export const videoCues = z.array(z.object({ at: z.number().int().nonnegative(), label: text })).min(1);
export const validCues = ({ cues, duration }) => !cues ||
  cues.every(({ at }, i) => at < duration && (!i || at > cues[i - 1].at));
const video = z.object({
  src: mediaUrl, poster: local, label: text, aspect: text,
  duration: z.number().positive(), frameRate: pixels, cues: videoCues.optional(),
});
const pairedVideo = video.extend({
  src: local,
  pair: z.object({ ...size, ...labels, label: text, beforeX: z.number().int().nonnegative(), afterX: pixels }),
});
const basic = z.object({
  id: z.string().regex(/^[a-z\d]+(?:-[a-z\d]+)*$/),
  title: text, product: text, role: text, summary: text,
  source, credit: source.optional(), date: z.string().date().optional(),
});
const explained = basic.extend({ limit: text });
const interactive = explained.extend({ tagline: text, experience: interaction });

const byTopic = {
  images: z.union([
    basic.extend({ images: z.array(image).length(1) }),
    explained.extend({
      comparison: z.object({ ...size, ...labels, before: mediaUrl, after: mediaUrl, beforeAlt: text, afterAlt: text })
        .refine(pair => pair.before !== pair.after),
    }),
    basic.extend({
      restoration: z.object({ before: image, after: image }).refine(pair => pair.before.src !== pair.after.src),
    }),
  ]),
  video: z.discriminatedUnion("section", [
    explained.extend({ section: z.literal("generated-clips"), video: video.refine(validCues) }),
    explained.extend({ section: z.literal("video-restoration"), video: pairedVideo }),
  ]),
  audio: explained.and(sound),
  software: interactive,
  creative: interactive,
};

export function hasEvidence(item, today) {
  return Boolean(item && Object.hasOwn(byTopic, item.topic) &&
    byTopic[item.topic].safeParse(item).success && (!item.date || item.date <= today));
}
