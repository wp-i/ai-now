// Dates refer to the source page unless the publisher supplies a generation log.
export const photographer = {
  id: "black-sand", topic: "video", section: "generated-clips",
  title: "黑沙滩上的摄影师", role: "参考生视频", product: "Seedance 2.6",
  tagline: "人物与海岸各用一张参考照。",
  date: "2026-12-19", dateLabel: "2026 年 12 月 19 日样片页发布",
  summary: "红衣女子在湿沙上转身，风把衣摆吹向一侧。第 7 秒左右切到近景，听快门响起，再看她放下相机时，眼睛和手指怎样从机身后露出来。",
  limit: "据 Plykit 标注，人物和海岸分别有照片作参考。原片约 10 秒，含风声和海浪声。近景里机身上的小字仍难辨认。",
  source: { label: "Plykit 样片与参考条件", url: "https://plykit.ai/seedance-2-6" },
  credit: { label: "模型公告", url: "https://console.volcengine.com/ark/region%3Acn-beijing/docs/model-release-announcement" },
  video: {
    src: "https://cdn.plykit.ai/media/seedance-2-6/seedance-2-6-r2v.mp4?v=0d7eccaf",
    poster: "/preview/photographer.webp", duration: 241 / 24, frameRate: 24,
    cues: [{ at: 2, label: "转身取景" }, { at: 7, label: "快门特写", featured: true }],
    label: "穿红衣的摄影师在黑沙滩上举起相机，海浪拍向岸边", aspect: "16 / 9",
  },
};

export const raincoat = {
  id: "kling-raincoat", topic: "video", section: "generated-clips",
  title: "门边的红伞", role: "文生视频", product: "可灵 Kling 4.5 Preview",
  tagline: "45 秒不切镜。脱下的雨衣，怎么又穿上了？",
  dateLabel: "2026 年 12 月实测",
  summary: "她把红伞挂在门边，走进客厅脱下雨衣。调到半速看第 33 秒，黄雨衣还搭在椅背上。镜头从鱼缸旁转过去，雨衣却又穿回了她身上。",
  limit: "KovAPI 用可灵 4.5 生成的 480p 样片，约 45 秒。对照第 4 秒和第 43 秒，红伞还在同一处。雨衣的变化只反映这次生成的结果。",
  source: { label: "KovAPI 原片与提示词", url: "https://kovapi.com/zh/model/kling-4.5-preview#k45-hard" },
  credit: { label: "可灵 4.5 模型说明", url: "https://help.aliyun.com/zh/model-studio/kling-v4-5-preview-video-generation" },
  video: {
    src: "https://img.kovapi.com/i/mp-c88fad40cb48c01c9be51096.mp4",
    poster: "/preview/kling-raincoat.webp", duration: 1081 / 24, frameRate: 24,
    cues: [{ at: 4, label: "放下红伞" }, { at: 24, label: "脱下雨衣" },
      { at: 33, label: "雨衣重现", featured: true }, { at: 39, label: "回到门口" }],
    label: "穿黄雨衣的女子把红伞放在门边，进屋喂鱼后又回到门口", aspect: "848 / 480",
  },
};

export const generatedVideo = {
  id: "volcanic-surf", topic: "video", section: "generated-clips",
  title: "暮色里的浪花", role: "文生视频", product: "Cicadas · 万相 Wan 3.0 Prime",
  tagline: "只用文字生成浪花撞礁、飞散和回流。",
  date: "2026-09-27", dateLabel: "2026 年 9 月 27 日生成",
  summary: "约第 2 秒，浪撞上右边的黑礁。放慢看，橙色的水雾还悬在空中，白沫已经沿着石缝往回流。",
  limit: "由文字生成，原片 5 秒，含海浪声。留意浪花退去后重新露出的石头，看看轮廓能否对上。",
  source: { label: "Cicadas 原片与提示词", url: "https://cicadas.ai/showcase#wan3-volcanic-surf" },
  video: {
    src: "https://cicadas.ai/showcase/videos/wan3-volcanic-surf.mp4",
    poster: "/preview/surf.webp", duration: 5, frameRate: 30,
    cues: [{ at: 1, label: "浪花撞礁", featured: true }, { at: 3, label: "白沫退去" }],
    label: "暮色里的浪花，文字生成的五秒海岸镜头", aspect: "16 / 9",
  },
};
