# AI Now

一个可以动手体验的中文 AI 作品展厅。调一颗星球的海平面，给同一首歌换个编曲，或逐帧比较旧片修复前后的细节。

**[打开 AI Now](https://ai-now-cn-261113.wp9617.chatgpt.site/)** · 无需登录

[![AI Now 电脑端首页。行星实验室、末班车、Dawnlings、纽约地铁和旧片对照。](docs/media/home-desktop.jpg)](https://ai-now-cn-261113.wp9617.chatgpt.site/)

## 从作品开始

| 专题 | 可以试什么 |
| --- | --- |
| [互动网页](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/creative) | 在行星实验室改变海岸线，摇晃装有水和果冻的盒子，试用机械打字机。 |
| [声音](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/audio) | 在同一进度切换《末班车》的流行和爵士编曲，听长笛声中的谈话在降噪前后的变化，播放完整歌曲《Jealousy》。 |
| [游戏](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/software) | 用方向键倾斜山谷，带着小团子滚过 Dawnlings 的坡道。进入 Ironvale 经营一座城镇。 |
| [图像](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/images) | 放大查看纽约地铁、街角人像、林间瀑布与北京胡同，拖动分隔线对照红岩落雪前后，检查老照片修复的细节。 |
| [视频](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/video) | 在滑动和并排之间切换，逐帧比较实拍原片与 FlashVSR 修复画面。留意前排男子举手时，人脸轮廓如何变化。 |

游戏与互动网页在点击时从作者站点加载，需要联网。若内嵌页面无法操作，可点「独立打开」。行星实验室需要 WebGL 2，Ironvale 适合电脑键鼠操作。

## 本地运行

需要 Node.js 22.13 或以上版本。在仓库根目录运行以下命令，打开终端显示的地址。

```sh
npm ci
npm run dev
```

首页和专题页使用仓库自带的[作品数据](content/showcase/)与素材，无需配置数据库。要调整首页和专题的选片，查看[公开目录](lib/output-catalog.js)。运行 `npm test` 检查目录、媒体文件和数据处理逻辑，运行 `npm run build` 生成生产构建。

[项目结构与发布](docs/development.md) · [选材与验收](docs/editorial.md) · [版本记录](docs/releases.md)

## 作品来源

专题页注明作者、来源和制作条件。图像和视频按实拍感筛选。素材的使用条件以原作者或发布平台的说明为准。

- 互动网页、游戏与声音的原作链接见[收录记录](docs/releases.md)。
- 纽约地铁与街角人像分别来自 [@WolfRiccardo 作品收录页](https://github.com/wuyoscar/GPT-Image2-Skill/blob/722460eca34284eca3fc37286b854a31d5a9163f/README.md#gallery-photography) 与 [Seedream 5.5](https://seed.bytedance.com/en/seedream5_5/)，瀑布与胡同分别来自 [Black Forest Labs](https://bfl.ai/models/flux-3-image) 与 [PickShot](https://pickshot.ai/p/t-20bb346b577d-1)。
- 雪景编辑来自 [PhotoWorkout 与摄影师 Florian Schindler](https://www.photoworkout.com/gpt-image-25-photo-editing-test/)，老照片修复来自 [なり。](https://note.com/nari_nari/n/n0bdb0aa505c0) 与 [BestPhoto](https://bestphoto.ai/blog/convert-slides-to-digital)，旧片对照来自 [FlashVSR](https://zhuang2002.github.io/FlashVSR/#s1)。
