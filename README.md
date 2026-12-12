# AI Now

AI Now 按实拍感筛选图像和视频，展示 AI 生成、照片编辑和实拍影像修复的结果。

**[打开 AI Now](https://ai-now-cn-261113.wp9617.chatgpt.site/)** · 中文 · 无需登录

[![AI Now 电脑端首页。林间瀑布、北京胡同和长桌旧片的同步修复对照。](docs/media/home-desktop.jpg)](https://ai-now-cn-261113.wp9617.chatgpt.site/)

## 从作品开始

每件作品都附原作者出处。用到参考素材、人工剪辑或其他制作协作时，页面会写清这些条件。

- **图像** · 打开瀑布和北京胡同的生成原图，拖动查看雪景编辑，比较老照片修复前后的细节。[浏览图像](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/images)
- **视频** · 同步播放长桌旁的人群实拍原片与 FlashVSR 修复结果，暂停对照同一帧。[浏览视频](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/video)
- **声音、游戏与网页** · 听电子舞曲副歌，试玩教堂首领战，体验网页打字机。[声音](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/audio) · [游戏](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/software) · [网页](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/creative)

## 本地运行

需要 Node.js 22.13 或以上。启动开发预览后，打开终端显示的地址。

```sh
npm ci
npm run dev
```

[项目结构与发布](docs/development.md) · [选材与验收](docs/editorial.md) · [版本记录](docs/releases.md)

展示素材的使用条件以原作者或发布平台的说明为准。首页预览中的瀑布和胡同分别来自 [Black Forest Labs](https://bfl.ai/models/flux-3-image) 与 [PickShot](https://pickshot.ai/p/t-20bb346b577d-1)，旧片对照来自 [FlashVSR](https://zhuang2002.github.io/FlashVSR/#s1)。
