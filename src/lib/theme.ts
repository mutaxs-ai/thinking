import type React from "react";
import type { Topic } from "./topics";

// 로고·시작 화면에 쓰는 세이지 녹색
export const ink = {
  950: "#1f2b25",
  900: "#27352e",
  800: "#314139",
  700: "#3e5248",
  600: "#536a5e",
  500: "#6e8479",
  300: "#b2c0b8",
  200: "#d3dcd6",
  100: "#e6ebe8",
  50: "#f3f5f4",
};

// 주제 종류마다 다른 색. 셋 다 같은 말랑한 파스텔 톤이라 함께 있어도 튀지 않는다.
// 사회·시사 = 민트 녹색, 철학·윤리 = 장밋빛(liam은 파랑을 싫어함), 가벼운 주제 = 복숭아·모래색
export const categoryDot: Record<Topic["category"], string> = {
  "사회·시사": "#4d9a68",
  "철학·윤리": "#c0636a",
  "가벼운 주제": "#c0804f",
};

export const categoryEmoji: Record<Topic["category"], string> = {
  "사회·시사": "🗞️",
  "철학·윤리": "🤔",
  "가벼운 주제": "🎈",
};

// 태그·카드 바탕
export const categoryTint: Record<Topic["category"], string> = {
  "사회·시사": "#e7f3ea",
  "철학·윤리": "#fbe6e8",
  "가벼운 주제": "#fdebdc",
};

export const categoryTintLight: Record<Topic["category"], string> = {
  "사회·시사": "#f3f9f4",
  "철학·윤리": "#fdf3f4",
  "가벼운 주제": "#fef6ef",
};

// 바탕색과 어울리는 글씨색: 같은 색의 아주 진한 톤(제목) / 중간 톤(설명) / 연한 톤(작은 글씨)
export const categoryText: Record<Topic["category"], { strong: string; body: string; soft: string }> = {
  "사회·시사": { strong: "#2b3d31", body: "#4f6156", soft: "#3e6e50" },
  "철학·윤리": { strong: "#46282b", body: "#6b4a4d", soft: "#a2525a" },
  "가벼운 주제": { strong: "#46301f", body: "#6b5340", soft: "#a25f30" },
};

/** 카드 안에서 쓸 글씨색 변수 (--c-strong, --c-body, --c-soft) */
export function categoryVars(c: Topic["category"]) {
  const t = categoryText[c];
  return { "--c-strong": t.strong, "--c-body": t.body, "--c-soft": t.soft } as React.CSSProperties;
}

export const label = (s: "pro" | "con") => (s === "pro" ? "긍정" : "부정");
