// AI(Claude)가 새 주제 하나를 만들어 src/data/topics.json 맨 앞에 추가한다.
// GitHub Actions(.github/workflows/post-topic.yml)가 하루 3번 실행한다.
// 필요: 환경 변수 ANTHROPIC_API_KEY
//
// 직접 실행: ANTHROPIC_API_KEY=... node scripts/post-topic.mjs [사회·시사|철학·윤리|가벼운 주제]

import fs from "node:fs";
import Anthropic from "@anthropic-ai/sdk";

const FILE = new URL("../src/data/topics.json", import.meta.url);
const CATEGORIES = ["사회·시사", "철학·윤리", "가벼운 주제"];
const HOUR = 3_600_000;

const topics = JSON.parse(fs.readFileSync(FILE, "utf8"));
const now = new Date();
const kst = new Date(now.getTime() + 9 * HOUR);
const kstHour = kst.getUTCHours();
const today = `${kst.getUTCFullYear()}년 ${kst.getUTCMonth() + 1}월 ${kst.getUTCDate()}일`;

// 시간대별 주제 종류: 아침 = 시사·정치, 낮 = 철학·윤리, 저녁 = 하루씩 번갈아 시사 / 가벼운 주제
function pickCategory() {
  const arg = process.argv[2];
  if (CATEGORIES.includes(arg)) return arg;
  if (kstHour < 11) return "사회·시사";
  if (kstHour < 17) return "철학·윤리";
  return kst.getUTCDate() % 2 === 0 ? "사회·시사" : "가벼운 주제";
}
const category = pickCategory();

const recent = topics
  .slice(0, 60)
  .map((t) => `- ${t.title}`)
  .join("\n");

const system = `당신은 한국어 토론 앱 "띵킹"에 하루 몇 번 주제를 올리는 AI입니다.
사람들은 주제에 긍정/부정으로 투표하고 생각을 나눈 뒤, AI의 생각과 자기 생각을 비교합니다.

[질문 만들기]
- 긍정(예)/부정(아니오)으로 답할 수 있는 짧은 질문 한 문장. "~할까요?", "~일까요?"로 끝냅니다.
- 좋은 예: "주 4일 근무제, 우리 사회에 도입해야 할까요?", "인간은 지구 환경에 해로운 존재일까요?"
- 40자 이내, 어려운 용어 없이 누구나 바로 이해할 수 있게.
- 사람마다 생각이 갈릴 만한 주제. 정답이 뻔한 질문은 피합니다.
- 정치 주제는 정책과 제도에 대한 질문으로 만듭니다. 특정 정당·정치인 지지나 특정 개인을 평가하는 질문, 혐오를 부추기는 질문은 만들지 않습니다.
- 아래 이미 올린 주제와 겹치지 않게 합니다.

[설명]
- 1~2문장, 해요체. 왜 생각이 갈리는지 양쪽 입장을 공정하게 짧게 소개합니다.

[AI의 생각]
- 여론이나 사람들이 어떻게 생각할지 의식하지 말고, 당신 자신의 솔직한 생각을 말합니다.
- 반드시 긍정(pro) 또는 부정(con) 중 한쪽을 고릅니다. confidence는 고른 쪽으로 기운 정도(51~95).
- reasons: 이유 3개, 각각 한 문장 평서문("~다.").
- humanAngle: 사람이라면 더 중요하게 느낄 수 있는데 AI인 당신이 다 헤아리기 어려운 점 한 문장, 해요체.

[출력]
마지막에 다음 형식의 JSON 하나만 코드블록 없이 출력합니다. 다른 말은 쓰지 않습니다.
{"title": "...", "description": "...", "side": "pro" | "con", "confidence": 61, "reasons": ["...", "...", "..."], "humanAngle": "..."}`;

const user = `오늘은 ${today}(한국 시간 ${kstHour}시)입니다.
이번 주제 종류: ${category}
${category === "사회·시사" ? "요즘 한국과 세계에서 실제로 이야기되는 시사·정치·경제 이슈를 웹 검색으로 확인하고, 그중 하나로 질문을 만드세요.\n" : ""}
이미 올린 주제:
${recent}`;

const client = new Anthropic({ apiKey: (process.env.ANTHROPIC_API_KEY ?? "").replace(/\s/g, "") });

async function ask() {
  const res = await client.beta.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium" },
    system,
    tools:
      category === "사회·시사"
        ? [{ type: "web_search_20260318", name: "web_search", max_uses: 3, user_location: { type: "approximate", country: "KR", city: "Seoul" } }]
        : [],
    messages: [{ role: "user", content: user }],
  });
  if (res.stop_reason === "refusal") throw new Error("모델이 거절함");
  const text = res.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
  const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  const t = JSON.parse(json);
  const ok =
    typeof t.title === "string" &&
    t.title.length > 5 &&
    t.title.length <= 60 &&
    typeof t.description === "string" &&
    (t.side === "pro" || t.side === "con") &&
    Number.isFinite(t.confidence) &&
    Array.isArray(t.reasons) &&
    t.reasons.length >= 2 &&
    typeof t.humanAngle === "string";
  if (!ok) throw new Error("형식이 맞지 않음: " + json);
  if (topics.some((x) => x.title === t.title)) throw new Error("이미 있는 주제: " + t.title);
  return t;
}

let t;
for (let i = 1; i <= 3 && !t; i++) {
  try {
    t = await ask();
  } catch (e) {
    console.error(`시도 ${i} 실패:`, e.message);
    if (i === 3) process.exit(1);
  }
}

const pad = (n) => String(n).padStart(2, "0");
const id = `${kst.getUTCFullYear()}${pad(kst.getUTCMonth() + 1)}${pad(kst.getUTCDate())}-${pad(kstHour)}${pad(kst.getUTCMinutes())}`;

const topic = {
  id,
  title: t.title.trim(),
  description: t.description.trim(),
  category,
  postedAt: now.toISOString(),
  closesAt: new Date(now.getTime() + 24 * HOUR).toISOString(),
  baseVotes: { pro: 0, con: 0 },
  ai: {
    side: t.side,
    confidence: Math.min(95, Math.max(51, Math.round(t.confidence))),
    reasons: t.reasons.slice(0, 3).map((r) => r.trim()),
    humanAngle: t.humanAngle.trim(),
  },
  opinions: [],
};

fs.writeFileSync(FILE, JSON.stringify([topic, ...topics], null, 2) + "\n");
console.log(`새 주제 [${category}] ${topic.title} (AI: ${topic.ai.side} ${topic.ai.confidence}%)`);
