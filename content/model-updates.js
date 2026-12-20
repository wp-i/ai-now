// Use a full timestamp whenever the publisher provides it. A date on its own
// means the date printed on the announcement. Never substitute the crawl time.
export const reviewedThrough = "2026-12-20";

const openaiNotes = { label: "ChatGPT 更新记录", url: "https://help.openai.com/en/articles/6825453-chatgpt-release-notes" };
const doubaoNotes = { label: "火山方舟模型公告", url: "https://console.volcengine.com/ark/region%3Acn-beijing/docs/model-release-announcement" };

// Keep the short front-page picks independent of the gallery's selection.
// Work IDs are resolved against the public catalog, never the candidate pool.
export const modelUpdates = [
  {
    id: "gemini-helium", category: "tools", announced: "2026-12-18T16:00:00Z",
    provider: "Google", title: "Gemini Helium",
    teaser: "Gemini Helium 上线",
    headline: "把一批任务分给多个助手并行处理",
    summary: "Helium 面向需要频繁调用模型的工作。比如让多个助手分别读代码、检查测试、整理修改记录，再把结果汇总。Google 把缩短等待时间和减少输出用量列为这次更新的重点。",
    access: "可在 Gemini、Google AI Studio 和 Gemini API 中使用。",
    source: { label: "Google 发布说明", url: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/" },
  },
  {
    id: "gpt-live-12", category: "voice", announced: "2026-12-18",
    provider: "OpenAI", title: "GPT-Live-1.2",
    teaser: "ChatGPT 语音加入屏幕共享",
    headline: "一边共享屏幕，一边向 ChatGPT 提问",
    summary: "说话时能继续听你补充，也能看摄像头或共享画面。比如拍着菜单翻页，中途补一句「只看素食」，让它按新要求接着找。",
    access: "Plus 和 Pro 可在新版 iOS、Android 应用里共享画面。Free 和 Go 支持纯语音，分批开放。",
    source: openaiNotes,
    detail: { label: "模型说明", url: "https://deploymentsafety.openai.com/gpt-live-1-2" },
  },
  {
    id: "claude-mcp-images", category: "tools", announced: "2026-12-18",
    provider: "Anthropic", title: "Claude MCP 连接器",
    headline: "工具可以把截图直接交给 Claude 看",
    summary: "浏览器工具截下一张页面，Claude 可以直接读取返回的图片。检查按钮是否挡住正文时，不必先让工具把整张截图转述成文字。",
    access: "这是开发接口的测试功能，需要启用相应的 MCP 连接器测试版本。",
    source: { label: "Claude 平台更新记录", url: "https://platform.claude.com/docs/en/release-notes/overview" },
  },
  {
    id: "intellect-4", category: "tools", announced: "2026-12-18",
    provider: "Prime Intellect", title: "INTELLECT-4",
    headline: "让多步分析沿用同一个 Python 环境",
    summary: "团队在 DeepSeek-V4-Flash 基础上做了后训练。配合 Prime Agent，模型可以保留上一步读入的数据、接着写代码，也能把子任务分给其他助手。",
    access: "已公开模型权重和训练工具。持续保留运行状态需要配套的执行环境。",
    source: { label: "团队发布说明", url: "https://www.primeintellect.ai/blog/intellect-4" },
  },
  {
    id: "gemini-duplex", category: "voice", announced: "2026-12-16T20:00:00Z",
    provider: "Google", title: "Gemini Live Duplex 1",
    headline: "听它怎样接住一句临时改口",
    summary: "镜头前摆着葡萄和橙子。说话的人故意把橙子叫作苹果，模型先纠正他。等它开始推荐葡萄，他又插话说不介意剥皮，回答随之改变。",
    access: "可在 Google AI Studio 试用 Duplex 1，目前主要针对英语优化。同期进入手机应用的是 Gemini Live 1。",
    source: { label: "Google 演示与说明", url: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/" },
    demo: {
      title: "把橙子说成苹果", kind: "英文对话演示",
      video: {
        src: "https://storage.googleapis.com/gweb-uniblog-publish-prod/original_videos/gemini-live-duplex-1-how-it-works.mp4",
        poster: "/preview/duplex.webp", duration: 32.93, aspect: "16 / 9",
        label: "Google 演示如何同时处理摄像头画面和交叠语音，英文原声",
        cues: [{ at: 8, label: "认出橙子" }, { at: 19, label: "中途插话" }],
      },
    },
  },
  {
    id: "mistral-5", category: "tools", announced: "2026-12-17T12:00:06Z",
    provider: "Mistral AI", title: "Mistral 5 Flash 与 Nano",
    headline: "同一代模型，分别面向编程和批处理",
    summary: "Flash 侧重写代码和连续调用工具，Nano 面向请求量大、单次等待不能太久的任务。团队可以用同一批工单，比较两个版本的分类准确率和处理时间。",
    access: "两个版本均已开放权重，托管 API 处于公开预览阶段。",
    source: { label: "Mistral 版本说明", url: "https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview" },
  },
  {
    id: "seedance-26", category: "visual", announced: "2026-12-16",
    provider: "字节跳动", title: "Seedance 2.6",
    teaser: "Seedance 2.6 参考生视频",
    headline: "用两张照片拍出海边的十秒钟",
    summary: "这次更新强调快速运动和镜头指令的执行。选入视频专题的样片分别用人像和海岸作参考，值得留意的是远景切到特写后，握相机的手和围巾还能不能对上。",
    access: "火山方舟已列出 2.6 版。样片来自 Plykit，页面另列了参考素材和生成条件。",
    source: doubaoNotes,
    related: ["black-sand"],
  },
  {
    id: "seed-world", category: "visual", announced: "2026-12-16",
    provider: "字节跳动", title: "Seed-World 1.0 Preview",
    headline: "从一张图出发，自己决定往哪走",
    summary: "键鼠操作和文字指令会改变后续生成的画面。比如沿着山路往前走，回头看看起点处的景物，再要求把白天变成傍晚。可以借此观察场景在转身和光线变化后能否保持一致。",
    access: "世界模型仍处于邀请测试阶段，调用接口需要单独申请权限。",
    source: doubaoNotes,
    detail: { label: "世界模型接入说明", url: "https://console.volcengine.com/ark/region%3Acn-beijing/docs/seed-world-1-0" },
  },
  {
    id: "seed-22-turbo", category: "tools", announced: "2026-12-16",
    provider: "字节跳动", title: "豆包 Seed 2.2 Turbo",
    headline: "从读图表、查资料到整理长文档",
    summary: "新版侧重拆解办公任务、调用工具和理解图表。可以给它一份有图表的报告，让它把结论、原始数字和页码整理成表格，逐条回看。",
    access: "火山方舟已提供模型。迁移旧应用时注意思考强度默认值和图片清晰度参数的变化。",
    source: doubaoNotes,
  },
  {
    id: "muse-2", category: "visual", announced: "2026-12-16T10:00:38Z",
    provider: "Meta", title: "Muse Image 2 与 Muse Video 2",
    headline: "让图片、视频或声音为新镜头提供参考",
    summary: "Meta 同时更新了图像和视频模型。视频最长可生成 30 秒。打开官方样片里的《Paris, 16mm》，看镜头从人脸转到广场时，人物衣着和手持摄影的晃动怎样延续。",
    access: "研究页公开了样片和分镜提示词。具体功能以各应用的开放范围为准。",
    source: { label: "Meta 样片与提示词", url: "https://research.meta.ai/blog/muse-video2-and-image2" },
    detail: { label: "应用功能说明", url: "https://about.fb.com/news/2026/12/introducing-muse-image-2-muse-video-2-new-ai-features/" },
  },
  {
    id: "deepseek-1214", category: "tools", announced: "2026-12-14",
    provider: "DeepSeek", title: "DeepSeek-V4.1-Flash-1214",
    headline: "看一段视频，再用代码还原动态场景",
    summary: "新版加强了需要连续操作的编程任务。官方展示了参考视频后重建的三维场景。留意机械手换指时，魔方的朝向、遮挡和颜色如何变化。",
    access: "这里播放的是代码运行效果的无声录屏。要自己操作三维场景，还需要得到并运行项目代码。",
    source: { label: "DeepSeek 发布说明", url: "https://api-docs.deepseek.com/news/news261214/" },
    demo: {
      title: "机械手转魔方", kind: "代码运行录屏",
      video: {
        src: "https://api-docs.deepseek.com/img/v4.1_261214_demo4.mp4",
        poster: "/preview/cube.webp", duration: 9.93, aspect: "16 / 9", silent: true,
        label: "机械手转动魔方的三维重建，DeepSeek 官方无声录屏",
      },
    },
  },
  {
    id: "seed3d-3", category: "visual", announced: "2026-12-14",
    provider: "字节跳动", title: "Seed3D 3.0",
    headline: "生成三维模型后，挑出一个部件继续修改",
    summary: "可以用多个角度的图片约束物体的形状，再按结构拆分部件。比如做一把椅子，就能单独检查扶手与椅背的连接处，保留其他部分再做细化。",
    access: "团队已公开不同精度和材质的对照样例。模型的首次发布早于 12 月 16 日的大会介绍。",
    source: { label: "Seed 团队发布说明", url: "https://seed.bytedance.com/en/blog/introducing-seed3d-3-0-finer-detail-more-control" },
  },
  {
    id: "astra-63", category: "tools", announced: "2026-12-11",
    provider: "OpenAI", title: "GPT-6.3 Astra",
    headline: "从网页设计到可以操作的小游戏",
    summary: "这次更新涉及编程、视觉设计和分析。三位创作者交出了不同的作品。可以走进一座雨夜园林，改变云层受光，或在海边小店里选购便当。",
    access: "这些是创作者发布的网页，制作分工和素材来源见各作品说明。",
    source: openaiNotes,
    related: ["shuiyue", "cloud-lab", "konbini"],
  },
  {
    id: "nano-banana-3", category: "visual", announced: "2026-12-08T17:00:00Z",
    provider: "Google", title: "Nano Banana 3",
    headline: "选中画面里的单个物体再修改",
    summary: "Gemini 的图像编辑器可以辨认画布上的物体，也可以保存自定义风格。试着只换掉客厅里的椅子，再比较附近的阴影、墙面和其他家具有没有一起改变。",
    access: "Google 公告面向年满 18 岁的 Gemini 用户，使用上限随订阅方案而变化。",
    source: { label: "Google 图像编辑演示", url: "https://blog.google/innovation-and-ai/products/gemini-app/nano-banana-3-gemini-app/" },
  },
];
