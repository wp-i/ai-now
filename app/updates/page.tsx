import { brandName } from "../../lib/brand";
import type { Metadata } from "next";
import { sharePreview } from "../../lib/share-preview";
import { SiteHeader } from "../Showcase";
import { readOutputTopics } from "../../lib/output-catalog";
import { readUpdates, filterUpdates } from "../../lib/model-updates";
import UpdateList from "./UpdateList";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "模型动态 · " + brandName,
  ...sharePreview("updates", 640, "MAGI-2.5 吃面戏的初版与补拍对照，保留 13 秒、重拍 8 秒"),
  description: "查近 7 天的模型更新与出处。并排看 MAGI-2.5 补拍前后的试镜画面，看可灵 4.5 动画与同人长片制作记录，给千问透明图换底色，查 Skydive 桌面操作计时。",
};

type UpdatesPageProps = {
  searchParams: Promise<Partial<Record<"category" | "q" | "range" | "media", string | string[]>>>;
};

export default async function Updates({ searchParams }: UpdatesPageProps) {
  const topics = await readOutputTopics();
  const now = new Date();
  const results = filterUpdates(readUpdates(topics, now), await searchParams, now);
  return <>
    <SiteHeader topics={topics} active="updates" />
    <UpdateList {...results} />
  </>;
}
