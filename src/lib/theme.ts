import type React from "react";
import type { Topic } from "./topics";

// 띵킹은 흰 바탕 + 차분한 세이지 녹색 한 가지 색만 쓴다. 밝기만 달리해서 구분한다.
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

// 주제 종류마다 다른 색. 셋 다 같은 차분한 톤(채도·밝기를 맞춤)이라 함께 있어도 튀지 않는다.
// 사회·시사 = 세이지 녹색, 철학·윤리 = 차분한 붉은색(liam은 파랑을 싫어함), 가벼운 주제 = 따뜻한 모래색
export const categoryDot: Record<Topic["category"], string> = {
  "사회·시사": "#3e5248",
  "철학·윤리": "#8a4c49",
  "가벼운 주제": "#86694a",
};

// 카드 바탕: 오늘 질문은 진하게, 지난 질문은 연하게
export const categoryTint: Record<Topic["category"], string> = {
  "사회·시사": "linear-gradient(160deg, #cddfd3 0%, #e2ece5 100%)",
  "철학·윤리": "linear-gradient(160deg, #ecd5d1 0%, #f5e8e5 100%)",
  "가벼운 주제": "linear-gradient(160deg, #ebdfce 0%, #f4eee5 100%)",
};

export const categoryTintLight: Record<Topic["category"], string> = {
  "사회·시사": "#eef4f0",
  "철학·윤리": "#f9efed",
  "가벼운 주제": "#f7f3ed",
};

// 바탕색과 어울리는 글씨색: 검정 대신 같은 색의 아주 진한 톤(제목) / 중간 톤(설명) / 연한 톤(작은 글씨)
export const categoryText: Record<Topic["category"], { strong: string; body: string; soft: string }> = {
  "사회·시사": { strong: "#1e3027", body: "#43574c", soft: "#637a6d" },
  "철학·윤리": { strong: "#3d1f1c", body: "#6b4441", soft: "#906763" },
  "가벼운 주제": { strong: "#382a1b", body: "#5e4d3a", soft: "#85715a" },
};

/** 카드 안에서 쓸 글씨색 변수 (--c-strong, --c-body, --c-soft) */
export function categoryVars(c: Topic["category"]) {
  const t = categoryText[c];
  return { "--c-strong": t.strong, "--c-body": t.body, "--c-soft": t.soft } as React.CSSProperties;
}

export const label = (s: "pro" | "con") => (s === "pro" ? "긍정" : "부정");
