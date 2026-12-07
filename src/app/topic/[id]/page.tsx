import { notFound } from "next/navigation";
import { getTopic, topics } from "@/lib/topics";
import TopicView from "./TopicView";

export function generateStaticParams() {
  return topics.map((t) => ({ id: t.id }));
}

export default async function TopicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const topic = getTopic(id);
  if (!topic) notFound();
  return <TopicView topic={topic} />;
}
