export const outputTopics = [
  { slug: "images", name: "图像", description: "写实生图、街景编辑、整幅高清修复与可环顾的全景。" },
  {
    slug: "video", name: "视频", description: "在站内观看 AI 短片、剪辑成片、镜头编辑与实拍视频修复。",
    sections: [
      { id: "generated-clips", name: "短片" },
      { id: "finished-edits", name: "剪辑成片" },
      { id: "scene-edits", name: "镜头编辑" },
      { id: "video-restoration", name: "高清修复" },
    ],
  },
  {
    slug: "audio", name: "声音", description: "试听 AI 改编与演唱的音乐，以及逐个拆开的生成音效。",
    sections: [
      { id: "sound-design", name: "拟音与声音设计" },
      { id: "music", name: "作曲与编曲" },
    ],
  },
  {
    slug: "software", name: "游戏", description: "实机游戏原型，以及 AI 生成的资产如何用在关卡里。",
    sections: [
      { id: "game-production", name: "制作环节" },
      { id: "playable-games", name: "游戏实机" },
    ],
  },
  { slug: "creative", name: "网页创作", nav: "网页", description: "可以打字、游览或转看商品的 AI 网页原作。" },
];

export const retiredOutputTopics = {
  worlds: { slug: "creative", section: "abyssal-garden" },
  motion: { slug: "video", section: "generated-clips" },
  editing: { slug: "video", section: "finished-edits" },
  music: { slug: "audio", section: "music" },
  spatial: { slug: "software", section: "game-production" },
};

export const retiredOutputTopic = slug => Object.hasOwn(retiredOutputTopics, slug) ? retiredOutputTopics[slug] : undefined;
export const topicPath = slug => "/topics/" + slug;
