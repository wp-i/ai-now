# ai昨日

ai昨日收录有公开出处的短片、图像、音乐、游戏和互动网页，另有按日期整理的模型动态。

**[浏览作品](https://ai-yesterday.wp9617.chatgpt.site/)** · [模型动态](https://ai-yesterday.wp9617.chatgpt.site/updates) · [收录标准](docs/editorial.md)

[![ai昨日首页，动画《赤城决斗》、水墨年集与透明水滴](public/preview/ai-yesterday-desktop.jpg)](https://ai-yesterday.wp9617.chatgpt.site/)

## 本地运行

需要 Node.js 22.13 或更高版本。公开页面使用仓库内的数据，无需配置数据库。

```sh
npm ci
npm run dev
```

用浏览器打开终端显示的地址。部分视频和互动作品需要联网，部分场景需要 WebGL 2。

## 开发与资料

运行 `npm test` 检查内容和交互逻辑，`npm run build` 生成生产版本。更多命令见[开发与发布](docs/development.md)。

[作品来源与署名](docs/sources.md) · [版本记录](docs/releases.md)
