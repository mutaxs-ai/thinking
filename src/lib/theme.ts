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

// 주제 종류는 같은 녹색의 점 밝기로만 구분한다 (카드 전체를 칠하지 않는다).
export const categoryDot: Record<Topic["category"], string> = {
  "사회·시사": ink[700],
  "철학·윤리": ink[500],
  "가벼운 주제": ink[300],
};

export const label = (s: "pro" | "con") => (s === "pro" ? "긍정" : "부정");
