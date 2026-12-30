// Dates refer to the source page unless the publisher supplies a generation log.
export const duel = {
  id: "kling-duel", topic: "video", section: "generated-clips",
  title: "赤城决斗", role: "动画短片", product: "可灵 4.5 Preview",
  tagline: "从街头交锋到屋顶追逐",
  date: "2026-12-28", dateLabel: "2026 年 12 月 28 日可灵发布样片",
  summary: "戴斗笠的剑客走进一条橙红色的长街。第 8 秒，他贴地躲过巨刃。切到第 28 秒，地上的黑点已经聚成一片眼睛。镜头再拉远，剑客跃上屋顶。",
  limit: "可灵官方教程展示了角色设定、街道参考图和分镜提示词。提示词里的时间与实际成片有出入，下面的时间点按成片标记。含奇幻打斗和密集眼睛的画面。原片约 177 MB，点击才加载。",
  source: { label: "可灵官方样片与分镜", url: "https://kling.ai/blog/kling-4-5-preview-ai-anime-video-generation" },
  video: {
    src: "https://static-78.klingai-cdn-aws.com/kling-blog/presigned_url/98b3b265-0b97-4376-b704-3a10e7d8f79f_kling_20261212_%E8%A7%86%E9%A2%91_45%E7%A7%92_16_9%E6%A8%AA%E7%94%BB_4318_3.mp4",
    poster: "/preview/kling-duel.jpg", duration: 1081 / 24, frameRate: 24, aspect: "1888 / 1072",
    cues: [{ at: 6, label: "巨刃横扫", featured: true }, { at: 14, label: "碎石腾起" },
      { at: 28, label: "群眼睁开" }, { at: 34, label: "跃上屋顶" }],
    label: "橙红色长街上，戴斗笠的剑客躲开巨刃，从街巷一路跃上屋顶",
  },
};

export const lantern = {
  id: "kling-lantern", topic: "video", section: "generated-clips",
  title: "天灯离手", role: "图生视频", product: "可灵 4.5 Preview",
  tagline: "先画一帧晚霞，再让风带走天灯。",
  date: "2026-12-16", dateLabel: "2026 年 12 月 16 日样片发布",
  summary: "先看贴着灯底的手指，再看发梢。第 2 秒左右，双手还托着灯，丝带已经被风吹起。再过一秒，灯和手掌之间露出了晚霞。",
  limit: "KovAPI 用 NovelAI Diffusion V5 画出首帧，再用可灵生成约 5 秒的动画。人物、颜色和构图都能在首帧中找到。",
  source: { label: "KovAPI 首帧与原片", url: "https://kovapi.com/zh/model/kling-4.5-preview#k45-lantern" },
  video: {
    src: "https://img.kovapi.com/i/mp-da2a3428ce907a254dadeb1a.mp4",
    poster: "/preview/kling-lantern.webp", duration: 121 / 24, frameRate: 24, aspect: "1888 / 1072",
    cues: [{ at: 1, label: "风吹丝带" }, { at: 2, label: "放开天灯", featured: true }],
    label: "银发女孩站在屋顶放飞天灯，晚霞映在远处的城市上空",
  },
};

export const post = {
  id: "kling-post", topic: "video", section: "generated-clips",
  title: "雪村的三封信", role: "文生视频", product: "可灵 4.5 Preview",
  tagline: "45 秒跟拍，数一数邮递员怀里的信。",
  date: "2026-12-16", dateLabel: "2026 年 12 月 16 日样片发布",
  summary: "邮递员抱着三封信走下雪坡。蓝门打开，她抽出一封递给老人。第 17 秒，门关上时还剩两封。再看下一次投递，手里的信还对得上吗？",
  limit: "这条手绘风样片由 KovAPI 用文字生成，原片为 480p。中途人物一度没有完整入镜，可以拖回第 28 秒看她抬手扶帽。",
  source: { label: "KovAPI 长镜头与提示词", url: "https://kovapi.com/zh/model/kling-4.5-preview#k45-postwoman" },
  video: {
    src: "https://img.kovapi.com/i/mp-ca653ef810698ce179a66584.mp4",
    poster: "/preview/kling-post.webp", duration: 1081 / 24, frameRate: 24, aspect: "848 / 480",
    cues: [{ at: 12, label: "递出第一封", featured: true }, { at: 17, label: "关门后" },
      { at: 28, label: "抬手扶帽" }, { at: 36, label: "第二次投递" }],
    label: "穿黄外套、戴红帽的邮递员沿雪坡送信，在蓝门前把信递给老人",
  },
};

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
  date: "2026-12-15", dateLabel: "2026 年 12 月 15 日样片发布",
  summary: "她把红伞挂在门边，走进客厅脱下雨衣。调到半速看第 33 秒，黄雨衣还搭在椅背上。镜头从鱼缸旁转过去，雨衣却又穿回了她身上。",
  limit: "KovAPI 用可灵 4.5 生成的 480p 样片，约 45 秒。对照第 4 秒和第 43 秒，红伞还在同一处。雨衣的变化只反映这次生成的结果。",
  source: { label: "KovAPI 原片与提示词", url: "https://kovapi.com/zh/model/kling-4.5-preview#k45-umbrella" },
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
