import type { Topic } from "./topics";

// 주제 종류마다 차분한 고유색. 흰 글씨가 잘 읽히도록 충분히 어둡게 잡았다.
export const categoryTheme: Record<Topic["category"], { gradient: string; tint: string }> = {
  "가벼운 주제": { gradient: "linear-gradient(150deg, #a8665f 0%, #8c5157 100%)", tint: "#9a5b5b" },
  "철학·윤리": { gradient: "linear-gradient(150deg, #66628f 0%, #4d4a72 100%)", tint: "#5a5680" },
  "사회·시사": { gradient: "linear-gradient(150deg, #4c7b78 0%, #3a6261 100%)", tint: "#436f6d" },
};

export const sideGradient = (s: "pro" | "con") =>
  s === "pro"
    ? "linear-gradient(150deg, #4a67a1 0%, #3d5a94 100%)"
    : "linear-gradient(150deg, #bf6646 0%, #a8523a 100%)";

export const aiGradient = "linear-gradient(160deg, #34363d 0%, #232428 100%)";
