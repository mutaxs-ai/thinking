// Claude가 직접 만든 주제를 src/data/topics.json 맨 앞에 추가한다 (API 키 없이 예약 작업에서 사용).
// 사용: node scripts/add-topic.mjs '<JSON>'
// JSON: {"category":"사회·시사"|"철학·윤리"|"가벼운 주제","title":"...","description":"...","side":"pro"|"con","confidence":61,"reasons":["...","...","..."],"humanAngle":"..."}

import fs from "node:fs";

const FILE = new URL("../src/data/topics.json", import.meta.url);
const CATEGORIES = ["사회·시사", "철학·윤리", "가벼운 주제"];
const HOUR = 3_600_000;

const t = JSON.parse(process.argv[2] ?? "");
const topics = JSON.parse(fs.readFileSync(FILE, "utf8"));
const errors = [];
if (!CATEGORIES.includes(t.category)) errors.push("category");
if (typeof t.title !== "string" || t.title.length < 6 || t.title.length > 60 || !/[까요요]\?$/.test(t.title)) errors.push("title (질문형, ~까요?)");
if (typeof t.description !== "string" || t.description.length < 10) errors.push("description");
if (t.side !== "pro" && t.side !== "con") errors.push("side");
if (!Number.isFinite(t.confidence) || t.confidence < 51 || t.confidence > 95) errors.push("confidence 51~95");
if (!Array.isArray(t.reasons) || t.reasons.length !== 3) errors.push("reasons 3개");
if (typeof t.humanAngle !== "string" || t.humanAngle.length < 10) errors.push("humanAngle");
if (topics.some((x) => x.title === t.title.trim())) errors.push("이미 있는 제목");
if (errors.length) {
  console.error("형식 오류:", errors.join(", "));
  process.exit(1);
}

const now = new Date();
const kst = new Date(now.getTime() + 9 * HOUR);
const pad = (n) => String(n).padStart(2, "0");
const id = `${kst.getUTCFullYear()}${pad(kst.getUTCMonth() + 1)}${pad(kst.getUTCDate())}-${pad(kst.getUTCHours())}${pad(kst.getUTCMinutes())}`;
if (topics.some((x) => x.id === id)) {
  console.error("같은 시각 주제가 이미 있음:", id);
  process.exit(1);
}

const topic = {
  id,
  title: t.title.trim(),
  description: t.description.trim(),
  category: t.category,
  postedAt: now.toISOString(),
  closesAt: new Date(now.getTime() + 24 * HOUR).toISOString(),
  baseVotes: { pro: 0, con: 0 },
  ai: {
    side: t.side,
    confidence: Math.round(t.confidence),
    reasons: t.reasons.map((r) => r.trim()),
    humanAngle: t.humanAngle.trim(),
  },
  opinions: [],
};
fs.writeFileSync(FILE, JSON.stringify([topic, ...topics], null, 2) + "\n");
console.log(`추가됨 [${topic.category}] ${topic.title} (AI: ${topic.ai.side} ${topic.ai.confidence}%)`);
