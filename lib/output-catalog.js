import { imageShowcase } from "../content/showcase/images.js";
import { duel, generatedVideo, lantern, photographer, post, raincoat } from "../content/showcase/generated-video.js";
import { restoredVideo } from "../content/showcase/restored-video.js";
import { audioShowcase } from "../content/showcase/audio.js";
import { gameShowcase } from "../content/showcase/games.js";
import { webShowcase } from "../content/showcase/web.js";
import { catalogSelection, homeSelection, homeSlots } from "../content/showcase/selection.js";
import { hasEvidence } from "./showcase-schema.mjs";
import { beijingDate } from "./editorial-schema.mjs";
import { groupOutputs } from "./output-selection.mjs";

const candidates = [
  ...imageShowcase, duel, lantern, post, photographer, raincoat, generatedVideo, restoredVideo,
  ...audioShowcase, ...gameShowcase, ...webShowcase,
];

// Fail closed for an unknown, incomplete or misplaced work. The catalog test
// reports the exact missing IDs before release, without taking down other items.
export function selectCatalog(pool, selection = catalogSelection, front = homeSelection, now = new Date()) {
  const today = beijingDate(now);
  const byId = new Map();
  for (const item of pool) {
    if (!item?.id) continue;
    // An ID collision must never replace an approved work with a new candidate.
    byId.set(item.id, byId.has(item.id) ? null : item);
  }
  const selected = Object.entries(selection).flatMap(([slug, ids]) =>
    ids.map(id => byId.get(id)).filter(item => item?.topic === slug && hasEvidence(item, today)));
  return groupOutputs(selected, [], [], now).filter(topic => topic.items.length).map(topic => {
    const published = new Map(topic.items.map(item => [item.id, item]));
    const homeItems = [...new Set(front[topic.slug] ?? [])].map(id => published.get(id)).filter(Boolean);
    return { ...topic, homeItems };
  });
}

export function resolveHomeSlots(topics) {
  const approved = new Map(topics.map(topic => [topic.slug, topic.homeItems]));
  return Object.fromEntries(Object.entries(homeSlots).map(([slot, [slug, id]]) =>
    [slot, approved.get(slug)?.find(item => item.id === id)]));
}

export async function readOutputTopics() {
  return selectCatalog(candidates);
}

export const readHomeTopics = readOutputTopics;
