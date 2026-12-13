export const restoredVideo = {
  id: "flashvsr-long-table", topic: "video", section: "video-restoration", wide: true,
  role: "实拍视频修复", product: "修复模型 · FlashVSR",
  title: "旧影像里，长桌旁的人群",
  summary: "前排的人低头、转身时，逐帧看手指和脸部轮廓。拖动分隔线，比较同一处衣领和远处的钢架。",
  limit: "两侧取自作者发布的同一段实拍对照。右侧的纹理由模型重建，细节可能与现场有出入。",
  source: { label: "FlashVSR 作者的实拍对照 · Clip 5", url: "https://zhuang2002.github.io/FlashVSR/#s1" },
  video: {
    src: "/outputs/flashvsr-long-table.mp4", poster: "/stills/flashvsr-long-table.webp",
    label: "长桌旁的人群，左边为原片，右边为同期修复画面", duration: 3.07, frameRate: 30, seekableFile: true, muted: true, aspect: "40 / 11",
  },
};
