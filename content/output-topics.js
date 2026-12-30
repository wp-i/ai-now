export const outputTopics = [
  { slug: "images", name: "图像", description: "放大四幅生成图，再拖动分隔线，对照实拍原图和 AI 编辑结果。" },
  {
    slug: "video", name: "视频", description: "从可灵 4.5 的 45 秒长镜头开始，找出黄雨衣的变化。还可以看两段海岸短片，逐帧对照实拍影像的修复效果。",
    sections: [
      { id: "generated-clips", name: "生成短片" },
      { id: "finished-edits", name: "剪辑成片" },
      { id: "scene-edits", name: "镜头编辑" },
      { id: "video-restoration", name: "实拍影像修复" },
    ],
  },
  { slug: "audio", name: "声音", legacyAnchor: "music", description: "同一句旋律，换三种编曲。也可以试试把长笛声压低，听清一段谈话。" },
  { slug: "software", name: "游戏", legacyAnchor: "playable-games", description: "逛一家海边便利店，倾斜山谷解开谜题，或从一座小镇开始建设。" },
  { slug: "creative", name: "网页创作", nav: "网页", description: "在园林里听雨、给云层打光、改变一颗行星的海岸线。点开后即可操作作者的网页。" },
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
