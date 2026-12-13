export const outputTopics = [
  { slug: "images", name: "图像", description: "查看 AI 生成的街拍、城市与自然风光，拖动对照雪景编辑，比较老照片修复前后的整幅画面。" },
  {
    slug: "video", name: "视频", description: "同步播放长桌旁的人群实拍原片与 FlashVSR 修复画面。",
    sections: [
      { id: "generated-clips", name: "短片" },
      { id: "finished-edits", name: "剪辑成片" },
      { id: "scene-edits", name: "镜头编辑" },
      { id: "video-restoration", name: "实拍影像修复" },
    ],
  },
  { slug: "audio", name: "声音", legacyAnchor: "music", description: "在同一处切换两种编曲，听长笛声中的人声降噪，或播放完整舞曲。" },
  { slug: "software", name: "游戏", legacyAnchor: "playable-games", description: "试玩山谷物理解谜和即时策略游戏，查看作者的制作过程。" },
  { slug: "creative", name: "网页创作", nav: "网页", description: "转动行星、模拟三种材料、在机械打字机上写字。" },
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
