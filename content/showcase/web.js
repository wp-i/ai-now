// Preview frames are PNG exports of the corresponding shared worlds.
const worlds = [
  { label: "冰环星", cover: "/originals/boreas.png",
    url: "https://videogameoutlaw.github.io/exosphere/#world=eyJ2IjoxLCJwIjoiYm9yZWFzIiwidCI6InJvY2siLCJzIjoiYm9yZWFzLWlpIiwiZSI6MCwibiI6WzAuNDYsMC41LDAuMzQsMC41LDEsMC4yOCwtNDgsMC4yXSwiYyI6WyIjMTIzZjYzIiwiI2E5YzZkNiIsIiNlNmYxZjgiLCIjYThlMGZmIl19" },
  { label: "熔岩星", cover: "/originals/cinder.png",
    url: "https://videogameoutlaw.github.io/exosphere/#world=eyJ2IjoxLCJwIjoiY2luZGVyIiwidCI6InJvY2siLCJzIjoiY2luZGVyLXZpaSIsImUiOjEsIm4iOlswLjQyLDAuOSwwLjA2LDAuMzIsMCwwLDcwLDAuM10sImMiOlsiI2ZmNWExNCIsIiMyYjFlMWMiLCIjNWE0MzNhIiwiI2ZmN2EzYyJdfQ" },
  { label: "海陆星", cover: "/originals/tellus.png",
    url: "https://videogameoutlaw.github.io/exosphere/#world=eyJ2IjoxLCJwIjoidGVsbHVzIiwidCI6InJvY2siLCJzIjoidGVsbHVzLXByaW1lIiwiZSI6MCwibiI6WzAuNTIsMC42LDAuNSwwLjU1LDAuNDUsMCw2NCwwLjM1XSwiYyI6WyIjMGQzZjdhIiwiIzNkN2EzYSIsIiM4YjZlNGMiLCIjNmZiMWZmIl19" },
  { label: "气态巨星", cover: "/originals/aurelia.png",
    url: "https://videogameoutlaw.github.io/exosphere/#world=eyJ2IjoxLCJwIjoiYXVyZWxpYSIsInQiOiJnYXMiLCJzIjoiYXVyZWxpYS12aSIsImUiOjAsIm4iOlswLjUsMC41NSwwLDAuNSwwLDAuODUsNDgsMC42XSwiYyI6WyIjYzc5YTYyIiwiI2VjZGNiNiIsIiM4YTU2M2EiLCIjZmZkOWEwIl19" },
];

export const webShowcase = [
  {
    id: "exosphere", topic: "creative", role: "实时渲染",
    title: "行星实验室", product: "Exosphere · Claude Fable 5.2",
    summary: "选一颗行星，进入实验室后拖动它。把 Ocean level 拉高，看看哪些陆地先被淹没，再调 Clouds 观察云层。",
    limit: "作者用 Claude Fable 5.2 完成网页和测试。星球由浏览器实时绘制，参数是虚构的。需要 WebGL 2。",
    source: { label: "VideoGameOutlaw 的源码", url: "https://github.com/VideoGameOutlaw/exosphere" },
    experience: {
      url: "https://videogameoutlaw.github.io/exosphere/",
      worlds, action: "进入实验室",
      hint: "拖动旋转，滚轮缩放。选 Tellus，再调 Ocean level 改变海岸线。",
    },
  },
  {
    id: "material-lab", topic: "creative", role: "物理模拟",
    title: "水、果冻和雪", product: "preacherxp · Claude Fable 5.2",
    summary: "往同一个容器里放入三种材料，再点 Shake 晃动。看水粒铺开、果冻回弹，雪块被压扁后还会保留多少形状。",
    limit: "作者用 Claude Code 完成模拟。粒子数量增加时，运算速度取决于设备性能。",
    source: { label: "作者实验与源码", url: "https://github.com/preacherxp/fable-five" },
    experience: {
      url: "https://preacherxp.github.io/fable-five/mpm/", action: "试试模拟",
      cover: "/originals/material-lab.jpg", alt: "透明盒内散开的蓝色水粒、粉色果冻与白色雪块",
      hint: "点 Water、Jelly 或 Snow 投料。Shake 晃动，Reset 重置。拖动画面换角度。",
    },
  },
  {
    id: "typed-page", topic: "creative", role: "交互设计",
    title: "书桌上的打字机", product: "Claire Vo · Claude Fable 5.2",
    summary: "敲几个字母，纸张随字锤向左走，视角逐渐推近。再按回车，听字车回到行首。",
    limit: "可用键盘输入，也可以点按打字机上的字键。",
    source: { label: "Claire Vo 的原作", url: "https://typed.page/" },
    experience: {
      url: "https://typed.page/", action: "试打几个字",
      cover: "/originals/typed-page.png", alt: "黄铜台灯旁的机械打字机和一张白纸",
      hint: "点打字机上的字键，或用键盘输入英文字母。按回车换行。",
    },
  },
];
