export const restoredVideo = {
  id: "flashvsr-long-table", topic: "video", section: "video-restoration", wide: true,
  role: "实拍修复", product: "FlashVSR",
  title: "长桌旁的人群",
  summary: "前排的人低头、转身时，逐帧看手指和脸部轮廓。拖动分隔线，比较同一处衣领和远处的钢架。",
  limit: "原片和修复结果来自同一段实拍录像，共 92 帧。模型重建的纹理可能与现场有出入。",
  source: { label: "FlashVSR 作者的实拍对照 · Clip 5", url: "https://zhuang2002.github.io/FlashVSR/#s1" },
  video: {
    // Ignore the black side bars in each half of the original 1920 × 528 file.
    pair: { width: 752, height: 528, beforeX: 100, afterX: 1060,
      label: "长桌旁的人群", beforeLabel: "实拍原片", afterLabel: "AI 修复" },
    src: "/outputs/flashvsr-long-table.mp4", poster: "/stills/flashvsr-long-table.webp",
    label: "长桌旁的人群，左边为原片，右边为同期修复画面", duration: 3.07, frameRate: 30, seekableFile: true, muted: true, aspect: "40 / 11",
  },
};
