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

// 카드 바탕색: 같은 세이지 녹색을 주제 종류마다 다른 밝기로 (진할수록 무거운 주제)
export const categoryTint: Record<Topic["category"], string> = {
  "사회·시사": "linear-gradient(160deg, #cddfd3 0%, #e2ece5 100%)",
  "철학·윤리": "linear-gradient(160deg, #d8e6dc 0%, #e9f1ec 100%)",
  "가벼운 주제": "linear-gradient(160deg, #e3eee6 0%, #f0f6f1 100%)",
};

export const label = (s: "pro" | "con") => (s === "pro" ? "긍정" : "부정");
