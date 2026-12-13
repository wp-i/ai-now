# AI Now

AI Now 收录可以直接体验的 AI 作品。调一颗星球的海平面，换一首歌的编曲，试玩游戏，或放大图像、逐帧对照视频。

**[打开 AI Now](https://ai-now-cn-261113.wp9617.chatgpt.site/)** · 中文 · 无需登录

[![AI Now 电脑端首页。行星实验室、末班车、Dawnlings、纽约地铁和旧片对照。](docs/media/home-desktop.jpg)](https://ai-now-cn-261113.wp9617.chatgpt.site/)

## 从作品开始

专题页注明作者、来源和制作条件。图像和视频只按实拍感入选。

- **网页** · 在行星实验室改变海岸线，摇晃装有水和果冻的盒子，试用机械打字机。[操作网页](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/creative)
- **声音** · 在同一进度切换《末班车》的流行和爵士编曲，对听长笛声中的谈话在降噪前后的变化，播放完整歌曲《Jealousy》。[试听声音](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/audio)
- **游戏** · 倾斜山谷，带着小团子滚过 Dawnlings 的坡道。进入 Ironvale 经营一座城镇。[试玩游戏](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/software)
- **图像** · 滑动浏览纽约地铁、街角人像、林间瀑布与北京胡同。点图按原始像素查看，拖动分隔线对照红岩落雪前后。[浏览图像](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/images)
- **视频** · 在滑动和并排之间切换，逐帧比较实拍原片与 FlashVSR 修复画面里长桌旁的人群。[浏览视频](https://ai-now-cn-261113.wp9617.chatgpt.site/topics/video)

游戏与互动网页在点击时从作者站点加载。部分作品需要 WebGL 2，Ironvale 适合电脑键鼠操作。

## 本地运行

需要 Node.js 22.13 或以上。启动开发预览后，打开终端显示的地址。

```sh
npm ci
npm run dev
```

[项目结构与发布](docs/development.md) · [选材与验收](docs/editorial.md) · [版本记录](docs/releases.md)

展示素材的使用条件以原作者或发布平台的说明为准。互动作品和声音的出处见[收录记录](docs/releases.md)。纽约地铁与街角人像分别来自 [@WolfRiccardo 作品收录页](https://github.com/wuyoscar/GPT-Image2-Skill/blob/722460eca34284eca3fc37286b854a31d5a9163f/README.md#gallery-photography) 与 [Seedream 5.5](https://seed.bytedance.com/en/seedream5_5/)，瀑布和胡同分别来自 [Black Forest Labs](https://bfl.ai/models/flux-3-image) 与 [PickShot](https://pickshot.ai/p/t-20bb346b577d-1)，雪景来自 [PhotoWorkout 与摄影师 Florian Schindler](https://www.photoworkout.com/gpt-image-25-photo-editing-test/)，旧片对照来自 [FlashVSR](https://zhuang2002.github.io/FlashVSR/#s1)。
