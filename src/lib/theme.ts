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
// 사회·시사 = 세이지 녹색, 철학·윤리 = 먼지 낀 파랑, 가벼운 주제 = 따뜻한 모래색
export const categoryDot: Record<Topic["category"], string> = {
  "사회·시사": "#3e5248",
  "철학·윤리": "#4a5874",
  "가벼운 주제": "#86694a",
};

// 카드 바탕: 오늘 질문은 진하게, 지난 질문은 연하게
export const categoryTint: Record<Topic["category"], string> = {
  "사회·시사": "linear-gradient(160deg, #cddfd3 0%, #e2ece5 100%)",
  "철학·윤리": "linear-gradient(160deg, #d4dcea 0%, #e7ecf4 100%)",
  "가벼운 주제": "linear-gradient(160deg, #ebdfce 0%, #f4eee5 100%)",
};

export const categoryTintLight: Record<Topic["category"], string> = {
  "사회·시사": "#eef4f0",
  "철학·윤리": "#eff2f7",
  "가벼운 주제": "#f7f3ed",
};

export const label = (s: "pro" | "con") => (s === "pro" ? "긍정" : "부정");
