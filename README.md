# AI Now

AI Now 是一个中文 AI 作品展厅，能直接看生成短片、放大原图、试玩互动作品，也能按模型或功能查近期更新和官方出处。

**[打开首页](https://ai-now-cn-261113.wp9617.chatgpt.site/)** · **[查模型动态](https://ai-now-cn-261113.wp9617.chatgpt.site/updates)** · [浏览源码](https://github.com/wp-i/ai-now)

无需登录。点「0:07 快门特写」看摄影师放下相机，放大《街角起风了》看发丝和镜框，或选一颗行星，进入实验室改变海岸线。

[![AI Now 桌面首页，展示黑沙滩上的摄影师、街角人像、行星实验室、园林、便利店和三种编曲。](public/preview/ai-now-desktop.jpg)](https://ai-now-cn-261113.wp9617.chatgpt.site/)

## 从作品开始

| 入口 | 可以试什么 |
| --- | --- |
| [模型动态](https://ai-now-cn-261113.wp9617.chatgpt.site/updates) | 按影像、语音、编程与工具筛选，也能搜厂商、功能或作品名。试试[以图搜图](https://ai-now-cn-261113.wp9617.chatgpt.site/updates?q=%E4%BB%A5%E5%9B%BE%E6%90%9C%E5%9B%BE)、[谷歌的语音更新](https://ai-now-cn-261113.wp9617.chatgpt.site/updates?category=voice&q=Google)或[透明背景](https://ai-now-cn-261113.wp9617.chatgpt.site/updates?q=%E9%80%8F%E6%98%8E%E8%83%8C%E6%99%AF)。点 [Gemini 演示](https://ai-now-cn-261113.wp9617.chatgpt.site/updates#demo-gemini-duplex) 的「0:19 中途插话」，听模型怎样接住改口。 |
| [互动网页](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/creative) | 穿过园林的月洞门，给云层打光，在行星实验室升高海平面，也可以投放果冻和试用机械打字机。 |
| [声音](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/audio) | 在同一进度切换《末班车》的流行、爵士和摇摆编曲，比较长笛声中的谈话在降噪前后的差异，播放完整歌曲《Jealousy》。 |
| [游戏](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/software) | 逛海边便利店，用方向键倾斜 Dawnlings 的山谷，或进入 Ironvale 经营一座城镇。 |
| [图像](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/images) | 放大看纽约地铁、街角人像、林间瀑布和北京胡同。拖动分隔线对照红岩落雪前后，并排比较两组老照片。 |
| [视频](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/video) | 半速或逐帧看 Seedance 2.6 的参考生视频和万相的文生视频，滑动或并排比较实拍原片和 FlashVSR 修复结果。 |

在模型动态里打开[飞过冬季乐园](https://ai-now-cn-261113.wp9617.chatgpt.site/updates#demo-kimi-winter-park)，看 [Kimi 团队](https://www.kimi.com/news/kimi-k3-2-flash)在 Blender 里展示的工程。点击录屏下方的时间点能跳到相应镜头，点模型名可回看制作说明。

动态页可用空格组合关键词，例如[可灵 样片](https://ai-now-cn-261113.wp9617.chatgpt.site/updates?q=%E5%8F%AF%E7%81%B5+%E6%A0%B7%E7%89%87)。复制地址栏可以分享当前搜索和分类，每条动态的「复制链接」则直达该条内容。公开搜索只查已核对的站内动态。

互动作品和外部影片需要联网。若内嵌网页打不开，可点「独立打开」。园林和行星实验室需要 WebGL 2，Ironvale 适合电脑键鼠操作。动态页标明人工核对日期，厂商演示与独立作品分开标注。套餐和地区限制以各厂商的最新公告为准。

## 本地运行

需要 Node.js 22.13 或以上版本。在仓库根目录运行以下命令，打开终端显示的地址。

```sh
npm ci
npm run dev
```

公开页面使用仓库内的作品和动态数据，无需配置数据库。调整首页与专题顺序请编辑[选片清单](content/showcase/selection.js)，新增动态请维护[模型公告与核对日期](content/model-updates.js)。[首页取舍与验收](docs/review-2026-12-26.md)列出本轮选片理由和复核范围。

- `npm test` 离线检查选片、媒体文件、时间与数据处理逻辑。
- `npm run check:links` 联网检查公开作品、模型公告与外部视频，提示距离上次核对的天数。
- `npm run build` 生成生产构建，数据库迁移与生产预览见[项目结构与发布](docs/development.md)。

[选材与验收](docs/editorial.md) · [版本记录](docs/releases.md)

## 作品来源

专题页注明作者、来源和制作条件。图像和视频按实拍感筛选。素材的使用条件以原作者或发布平台的说明为准。

- 互动网页、游戏与声音的原作链接见[收录记录](docs/releases.md)。三种编曲出自 [YuE2 研究团队](https://map-yue2.github.io/#agentic-music-editing)，生成短片来自 [Plykit](https://plykit.ai/seedance-2-6) 与 [Cicadas](https://cicadas.ai/showcase#wan3-volcanic-surf)。
- 纽约地铁与街角人像分别来自 [@WolfRiccardo 作品收录页](https://github.com/wuyoscar/GPT-Image2-Skill/blob/722460eca34284eca3fc37286b854a31d5a9163f/README.md#gallery-photography) 与 [Seedream 5.5](https://seed.bytedance.com/en/seedream5_5/)，瀑布与胡同分别来自 [Black Forest Labs](https://bfl.ai/models/flux-3-image) 与 [PickShot](https://pickshot.ai/p/t-20bb346b577d-1)。
- 雪景编辑来自 [PhotoWorkout 与摄影师 Florian Schindler](https://www.photoworkout.com/gpt-image-25-photo-editing-test/)，老照片修复来自 [なり。](https://note.com/nari_nari/n/n0bdb0aa505c0) 与 [BestPhoto](https://bestphoto.ai/blog/convert-slides-to-digital)，旧片对照来自 [FlashVSR](https://zhuang2002.github.io/FlashVSR/#s1)。
