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
  ...sharePreview("updates", 640, "模型动态中的水墨动画、样片选择和来源链接"),
  description: "按日期、厂商或功能查询模型更新。收录官方发布、创作者作品和独立实测，附原始出处。",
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
