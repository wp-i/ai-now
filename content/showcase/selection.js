// The order in a topic and the order on the front page are independent.
// Adding a candidate to the source files never publishes it.
export const catalogSelection = {
  images: ["subway-platform", "windy-crossing", "forest-waterfall", "winter-hutong",
    "red-cliffs-snow", "nari-album", "beach-slide"],
  video: ["kling-duel", "kling-lantern", "kling-post", "black-sand", "kling-raincoat", "volcanic-surf", "flashvsr-long-table"],
  audio: ["yue-last-train", "flute-dialogue", "suno-jealousy"],
  software: ["konbini", "dawnlings", "ironvale"],
  creative: ["shuiyue", "cloud-lab", "exosphere", "material-lab", "typed-page"],
};

// Every visible position is an editorial decision. Do not substitute the first
// work in a category when the chosen work is withdrawn or missing evidence.
export const homeSlots = {
  feature: ["video", "kling-duel"],
  photograph: ["images", "windy-crossing"],
  studio: ["creative", "exosphere"],
  landscape: ["creative", "shuiyue"],
  game: ["software", "konbini"],
  sound: ["audio", "yue-last-train"],
  motion: ["video", "kling-lantern"],
  tracking: ["video", "kling-post"],
  light: ["creative", "cloud-lab"],
  edit: ["images", "red-cliffs-snow"],
  restoration: ["video", "flashvsr-long-table"],
};

export const homeSelection = Object.fromEntries(Object.keys(catalogSelection).map(topic => [
  topic, Object.values(homeSlots).filter(([slug]) => slug === topic).map(([, id]) => id),
]));
