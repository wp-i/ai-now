import { outputTopics, retiredOutputTopic } from "../content/output-topics.js";
import { beijingDate } from "./editorial-schema.mjs";

const legacyTopics = { image: "images", video: "video" };

function fromEditorial(story, today) {
  if (!story.evidence || !story.boundary || !story.sources?.length ||
      story.published > today || /[？?]/.test(story.title)) return null;

  const topic = story.output ?? legacyTopics[story.category];
  const { type, url, poster, description } = story.evidence;
  const item = {
    id: story.id,
    topic,
    product: story.tag,
    title: story.title,
    summary: story.summary,
    limit: story.boundary,
    date: story.published,
    source: story.sources[0],
    caption: description,
  };
  if (type === "image") item.images = [{ src: url, alt: description }];
  if (type === "video") item.video = { src: url, poster, label: description };
  if (type === "audio") item.audio = { src: url, label: description };
  return item;
}

export function groupOutputs(curated, edition, archived = [], now = new Date()) {
  const today = beijingDate(now);
  const selected = new Map();
  const idSet = new Set();
  const curatedClips = new Set(curated.filter(item => item?.section === "generated-clips" && item.video?.src));
  const clipSources = new Set();
  const recentItems = edition.map(story => fromEditorial(story, today)).filter(Boolean);
  const archiveItems = archived.map(story => fromEditorial(story, today)).filter(Boolean);
  const recent = new Set(recentItems);
  const active = new Set();
  const latestFirst = (a, b) => (b.date ?? "").localeCompare(a.date ?? "");
  for (const candidate of [...curated, ...recentItems.sort(latestFirst), ...archiveItems.sort(latestFirst)]) {
    if (!candidate) continue;
    const retired = retiredOutputTopic(candidate.topic);
    const item = retired ? { ...candidate, topic: retired.slug, section: candidate.section ?? retired.section } : candidate;
    if (!outputTopics.some(topic => topic.slug === item.topic)) continue;
    if (idSet.has(item.id)) continue;
    const page = new URL(item.source.url);
    // A reviewed source page may host multiple films at distinct anchors.
    // Feed candidates still deduplicate by page. Reusing a file is never a new film.
    const clip = curatedClips.has(candidate);
    if (clip && clipSources.has(item.video.src)) continue;
    if (!clip && !item.comparison && !item.artwork && !item.panorama) page.hash = "";
    for (const key of [...page.searchParams.keys()]) {
      if (key.startsWith("utm_") || key === "gclid" || key === "fbclid") page.searchParams.delete(key);
    }
    page.searchParams.sort();
    if (selected.has(page.href)) continue;
    selected.set(page.href, item);
    if (clip) clipSources.add(item.video.src);
    idSet.add(item.id);
    if (recent.has(candidate)) active.add(item);
  }
  const result = [...selected.values()];
  return outputTopics.map(topic => {
    const [first, ...rest] = result.filter(item => item.topic === topic.slug);
    return { ...topic, items: first ? [first, ...rest.filter(item => active.has(item)), ...rest.filter(item => !active.has(item))] : [] };
  });
}
