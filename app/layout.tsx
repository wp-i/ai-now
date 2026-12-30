import type { Metadata } from "next";
import { sharePreview } from "../lib/share-preview";
import "./globals.css";

const title = "AI Now · 作品精选与模型动态";
const description = "看可灵 4.5 的三图合拍与 45 秒长镜头，查 ChatGPT Skydive 的桌面实测。放大生成原图，转动三维行星，试玩游戏，切换编曲。按模型或功能搜索近期更新与出处。";

export const metadata: Metadata = {
  title,
  description,
  ...sharePreview("home", 640, "AI Now 首页的黑沙滩摄影师、街角人像、行星实验室和可灵、Skydive、MAGI-2 三组实测与演示"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
