import { restoredVideo } from "../content/showcase/restored-video.js";
import { imageShowcase } from "../content/showcase/images.js";
import { videoShowcase } from "../content/showcase/video.js";
import { audioShowcase } from "../content/showcase/audio.js";
import { gameShowcase } from "../content/showcase/games.js";
import { webShowcase } from "../content/showcase/web.js";
import { groupOutputs } from "./output-selection.mjs";

const curated = [
  ...imageShowcase,
  ...videoShowcase,
  restoredVideo,
  ...audioShowcase,
  ...gameShowcase,
  ...webShowcase,
];

// Only visual works reviewed at full size and in motion may appear on either page.
const visualSelection = {
  images: ["subway-platform", "windy-crossing", "forest-waterfall", "winter-hutong", "red-cliffs-snow", "nari-album", "beach-slide"],
  video: ["flashvsr-long-table"],
};
const homeSelection = new Set([
  "subway-platform", "windy-crossing", "forest-waterfall", "winter-hutong",
  "flashvsr-long-table", "exosphere", "yue-last-train", "dawnlings",
]);

export async function readOutputTopics() {
  const published = curated.filter(item => {
    const selection = visualSelection[item.topic];
    return !selection || selection.includes(item.id);
  });
  return groupOutputs(published, []);
}

export async function readHomeTopics() {
  const topics = await readOutputTopics();
  return topics.map(topic => ({
    ...topic,
    homeItems: topic.items.filter(item => homeSelection.has(item.id)),
  }));
}
