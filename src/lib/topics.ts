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

/** 서버에서 받은, 모두가 함께 보는 의견 */
export type SharedOpinion = Opinion & {
  mine: boolean;
  liked: boolean;
  hidden: boolean; // 신고가 모여 다른 사람에게는 보이지 않음
};

export const OPINION_MAX = 200;
export const NICKNAME_MAX = 12;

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

export function isUpcoming(topic: Topic, now = new Date()) {
  return now < new Date(topic.postedAt);
}
