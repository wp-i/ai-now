import { brandName } from "../lib/brand";
import type { Metadata } from "next";
import { sharePreview } from "../lib/share-preview";
import "./globals.css";

const title = brandName + " · 作品精选与模型动态";
const description = brandName + "收录短片、图像、音乐、游戏和互动网页，附创作者、原作链接与模型更新记录。";

export const metadata: Metadata = {
  title,
  description,
  ...sharePreview("home", 640, brandName + " 首页的可灵 4.5 赤城决斗、MAGI-2.5 水墨赶集和千问透明水滴"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
