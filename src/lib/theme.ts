import type { Topic } from "./topics";

// 띵킹은 차분한 세이지 녹색 한 가지 색만 (흰 바탕) 쓴다. 밝기만 달리해서 구분한다.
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

// 주제 종류는 같은 녹색의 다른 밝기로 구분한다.
export const categoryTheme: Record<Topic["category"], { gradient: string }> = {
  "가벼운 주제": { gradient: `linear-gradient(150deg, ${ink[500]} 0%, ${ink[600]} 100%)` },
  "철학·윤리": { gradient: `linear-gradient(150deg, ${ink[700]} 0%, ${ink[800]} 100%)` },
  "사회·시사": { gradient: `linear-gradient(150deg, ${ink[800]} 0%, ${ink[950]} 100%)` },
};

// 긍정 = 진한 녹색 + ○, 부정 = 연한 녹색 + ✕ (밝기와 모양 둘 다로 구분)
export const sideStyle = (s: "pro" | "con") =>
  s === "pro"
    ? { background: ink[700], color: "#ffffff" }
    : { background: ink[200], color: ink[900] };

export const mark = (s: "pro" | "con") => (s === "pro" ? "○" : "✕");

export const aiGradient = `linear-gradient(160deg, ${ink[900]} 0%, ${ink[950]} 100%)`;
