import data from "@/data/topics.json";

export type Side = "pro" | "con";

export type Opinion = {
  id: string;
  author: string;
  side: Side;
  text: string;
  likes: number;
  createdAt: string; // ISO
};

export type AiOpinion = {
  side: Side;
  confidence: number; // 0~100, 고른 쪽으로 얼마나 기울었는지
  reasons: string[];
  humanAngle: string; // "사람이라면 이런 점을 더 중요하게 볼 수도 있다"
};

export type Topic = {
  id: string;
  title: string;
  description: string;
  category: "가벼운 주제" | "사회·시사" | "철학·윤리";
  postedAt: string; // ISO
  closesAt: string; // ISO
  baseVotes: { pro: number; con: number };
  ai: AiOpinion;
  opinions: Opinion[];
};

// 주제는 src/data/topics.json에 쌓인다. AI가 하루 3번 자동으로 새 주제를 맨 앞에 추가한다
// (scripts/post-topic.mjs, .github/workflows/post-topic.yml).
export const topics = data as Topic[];

export function getTopic(id: string) {
  return topics.find((t) => t.id === id);
}

export function isOpen(topic: Topic, now = new Date()) {
  return new Date(topic.postedAt) <= now && now < new Date(topic.closesAt);
}

export function isClosed(topic: Topic, now = new Date()) {
  return now >= new Date(topic.closesAt);
}

// 인기 기준: 참여 수 = 투표 수 + 의견 수
export function participation(topic: Topic) {
  return topic.baseVotes.pro + topic.baseVotes.con + topic.opinions.length;
}

export function isUpcoming(topic: Topic, now = new Date()) {
  return now < new Date(topic.postedAt);
}
