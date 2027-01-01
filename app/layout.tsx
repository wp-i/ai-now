import { brandName } from "../lib/brand";
import type { Metadata } from "next";
import { sharePreview } from "../lib/share-preview";
import "./globals.css";

const title = brandName + " · 作品精选与模型动态";
const description = "逐帧看可灵 4.5 的 45 秒动画，同步对照可灵和 MAGI-2 的过肩摔。看 MAGI-2.5 如何补拍最后 8 秒，给千问透明图换底色，试做 ChatGPT Skydive 读表题。";

export const metadata: Metadata = {
  title,
  description,
  ...sharePreview("home", 640, brandName + " 首页的可灵 4.5 赤城决斗、MAGI-2.5 裙摆化蝶和千问透明水滴"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
