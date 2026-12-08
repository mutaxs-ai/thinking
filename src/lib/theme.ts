import type { Topic } from "./topics";

// 주제 종류마다 고유한 색. 카드와 주제 화면 머리에 같이 쓴다.
export const categoryTheme: Record<Topic["category"], { gradient: string; tint: string }> = {
  "가벼운 주제": { gradient: "linear-gradient(135deg, #ff7a59 0%, #ff3d77 100%)", tint: "#ff3d77" },
  "철학·윤리": { gradient: "linear-gradient(135deg, #8b5cf6 0%, #4f46e5 100%)", tint: "#6d4ff0" },
  "사회·시사": { gradient: "linear-gradient(135deg, #14c4a8 0%, #2b7cff 100%)", tint: "#1f9fd6" },
};
