import { brandName } from "../../../lib/brand";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { TopicShowcase } from "../../Showcase";
import { outputTopics, retiredOutputTopic, topicPath } from "../../../content/output-topics";
import { readOutputTopics } from "../../../lib/output-catalog";

export const dynamic = "force-dynamic";

type TopicPage = { params: Promise<{ topic: string }> };

export async function generateMetadata({ params }: TopicPage): Promise<Metadata> {
  const { topic } = await params;
  const match = outputTopics.find(item => item.slug === topic);
  return match ? { title: match.name + " · " + brandName, description: match.description } : {};
}

export default async function TopicPage({ params }: TopicPage) {
  const { topic } = await params;
  const retired = retiredOutputTopic(topic);
  if (retired) {
    const topics = await readOutputTopics();
    const target = topics.find(item => item.slug === retired.slug);
    const hasSection = target?.legacyAnchor === retired.section ||
      target?.items.some(item => item.section === retired.section || item.id === retired.section);
    permanentRedirect(topicPath(retired.slug) + (hasSection ? "#" + retired.section : ""));
  }
  if (!outputTopics.some(item => item.slug === topic)) notFound();
  const topics = await readOutputTopics();
  const selected = topics.find(item => item.slug === topic);
  if (!selected) notFound();
  return <TopicShowcase topics={topics} topic={selected} />;
}
