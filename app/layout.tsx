import type { Metadata } from "next";
import { sharePreview } from "../lib/share-preview";
import "./globals.css";

const title = "AI Now · 作品精选与模型动态";
const description = "看 AI 短片的关键镜头，放大生成原图，转动三维行星，试玩游戏，切换编曲试听。按模型或功能搜索近期更新，查看原作、制作条件和官方出处。";

export const metadata: Metadata = {
  title,
  description,
  ...sharePreview("home", 613, "AI Now 首页上的黑沙滩摄影师、街角人像和行星实验室"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
