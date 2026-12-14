// 예약 작업이 주제를 못 올렸을 때를 대비한 예비 게시 (GitHub Actions, 무료).
// 가장 최근 주제가 90분 안에 올라오지 않았으면 scripts/reserve-topics.json에서 하나를 꺼내 올린다.
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const TOPICS = new URL("../src/data/topics.json", import.meta.url);
const RESERVE = new URL("./reserve-topics.json", import.meta.url);
const topics = JSON.parse(fs.readFileSync(TOPICS, "utf8"));
const latest = Math.max(...topics.map((t) => +new Date(t.postedAt)));
if (Date.now() - latest < 90 * 60_000 && !process.env.FORCE) {
  console.log("최근 주제가 이미 있음. 예비 게시 안 함.");
  process.exit(0);
}

const reserve = JSON.parse(fs.readFileSync(RESERVE, "utf8"));
const used = new Set(topics.map((t) => t.title));
const kstHour = (new Date().getUTCHours() + 9) % 24;
const want = kstHour < 10 ? "사회·시사" : kstHour < 15 ? "철학·윤리" : kstHour < 18 ? "가벼운 주제" : "사회·시사";
const left = reserve.filter((r) => !used.has(r.title));
const pick = left.find((r) => r.category === want) ?? left[0];
if (!pick) {
  console.error("예비 주제가 다 떨어졌어요.");
  process.exit(1);
}
execFileSync("node", [new URL("./add-topic.mjs", import.meta.url).pathname, JSON.stringify(pick)], { stdio: "inherit" });
fs.writeFileSync(RESERVE, JSON.stringify(reserve.filter((r) => r !== pick), null, 2) + "\n");
console.log(`예비 주제 게시. 남은 예비 주제 ${left.length - 1}개`);
