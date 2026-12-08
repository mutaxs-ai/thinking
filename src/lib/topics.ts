// 임시 데이터. 나중에 데이터베이스와 AI가 매일 올리는 주제로 바뀐다.

export type Side = "pro" | "con";

export type Opinion = {
  id: string;
  author: string;
  side: Side;
  text: string;
  likes: number;
  createdAt: string; // ISO
};

export type AiOpinion = {
  side: Side;
  confidence: number; // 0~100, 고른 쪽으로 얼마나 기울었는지
  reasons: string[];
  humanAngle: string; // "사람이라면 이런 점을 더 중요하게 볼 수도 있다"
};

export type Topic = {
  id: string;
  title: string;
  description: string;
  category: "가벼운 주제" | "사회·시사" | "철학·윤리";
  postedAt: string; // ISO
  closesAt: string; // ISO
  baseVotes: { pro: number; con: number };
  ai: AiOpinion;
  opinions: Opinion[];
};

const today = new Date();
const at = (hour: number, dayOffset = 0) => {
  const d = new Date(today);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

export const topics: Topic[] = [
  {
    id: "four-day-week",
    title: "주 4일 근무제, 우리 사회에 도입해야 할까요?",
    description:
      "일주일에 4일만 일하고 3일을 쉬는 제도예요. 삶의 질이 좋아진다는 기대와, 생산성과 임금이 떨어질 거라는 걱정이 함께 있어요.",
    category: "사회·시사",
    postedAt: at(0),
    closesAt: at(0, 1),
    baseVotes: { pro: 0, con: 0 },
    ai: {
      side: "pro",
      confidence: 61,
      reasons: [
        "시범 운영한 회사들에서 생산성이 유지됐다는 사례가 있다.",
        "쉬는 날이 늘면 소비와 지역 경제에도 도움이 될 수 있다.",
        "다만 업종마다 맞지 않을 수 있어 단계적 도입이 필요하다.",
      ],
      humanAngle:
        "작은 가게 사장님처럼 하루를 비우면 바로 손해가 나는 사람의 걱정은 숫자로 다 보이지 않아요.",
    },
    opinions: [],
  },
  {
    id: "humans-and-earth",
    title: "인간은 지구 환경에 해로운 존재일까요?",
    description:
      "기후 변화와 사라지는 동식물을 보면 인간이 문제라는 생각도 들고, 자연을 지키고 되살리는 것도 결국 인간이라는 생각도 들어요.",
    category: "철학·윤리",
    postedAt: at(0),
    closesAt: at(0, 2),
    baseVotes: { pro: 0, con: 0 },
    ai: {
      side: "pro",
      confidence: 65,
      reasons: [
        "산업화 이후 기후 변화와 생물 다양성 감소의 가장 큰 원인이 인간 활동이라는 과학적 근거가 뚜렷하다.",
        "지금의 에너지 사용과 소비 방식이 이어지면 피해는 앞으로 더 커진다.",
        "다만 해로운 건 인간의 존재 자체보다 지금의 방식이고, 피해를 줄이고 되돌릴 수 있는 것도 인간뿐이다.",
      ],
      humanAngle:
        "자연에서 위로받고 자연을 지키려 애쓰는 사람에게는 '해로운 존재'라는 말이 억울하게 느껴질 수 있다는 점은 제가 다 헤아리기 어려워요.",
    },
    opinions: [],
  },
  {
    id: "partner-phone",
    title: "연인의 휴대폰, 볼 권리가 있을까요?",
    description:
      "서로 믿는다면 보여줄 수 있어야 한다는 사람도 있고, 연인이어도 사생활은 지켜져야 한다는 사람도 있어요.",
    category: "가벼운 주제",
    postedAt: at(8),
    closesAt: at(8, 1),
    baseVotes: { pro: 214, con: 486 },
    ai: {
      side: "con",
      confidence: 72,
      reasons: [
        "신뢰는 확인으로 만들어지기보다 확인하지 않아도 되는 관계에서 자란다.",
        "휴대폰에는 연인이 아닌 다른 사람들의 대화도 들어 있다.",
        "보여주는 건 자유지만, 볼 '권리'가 되면 강요가 된다.",
      ],
      humanAngle:
        "한 번 배신을 겪은 사람에게는 확인이 관계를 지키는 방법일 수 있다는 점은 제가 충분히 느끼기 어려운 부분이에요.",
    },
    opinions: [
      {
        id: "o1",
        author: "새벽커피",
        side: "con",
        text: "보여달라고 하는 순간 이미 믿음이 깨진 거라고 생각해요.",
        likes: 38,
        createdAt: at(8),
      },
      {
        id: "o2",
        author: "솔직한곰",
        side: "pro",
        text: "숨길 게 없으면 못 보여줄 이유도 없지 않나요? 저는 서로 비번 알아요.",
        likes: 21,
        createdAt: at(8),
      },
      {
        id: "o3",
        author: "퇴근하고싶다",
        side: "con",
        text: "친구가 저한테 한 비밀 얘기까지 보여주는 건 친구한테 실례 같아요.",
        likes: 17,
        createdAt: at(8),
      },
    ],
  },
  {
    id: "ai-art",
    title: "AI가 그린 그림도 예술일까요?",
    description:
      "AI 그림이 공모전에서 상을 받기도 해요. 만든 과정이 중요한지, 보는 사람의 감동이 중요한지 생각해 봐요.",
    category: "철학·윤리",
    postedAt: at(12),
    closesAt: at(12, 1),
    baseVotes: { pro: 352, con: 298 },
    ai: {
      side: "pro",
      confidence: 58,
      reasons: [
        "예술의 기준을 '누가 만들었나'보다 '무엇을 느끼게 하나'에 두면 포함된다.",
        "사진도 처음엔 예술이 아니라는 말을 들었다.",
        "다만 프롬프트를 쓴 사람의 의도가 있어야 의미가 생긴다고 본다.",
      ],
      humanAngle:
        "그림 한 장에 들인 시간과 고생을 존중하는 마음은 사람이 더 크게 느낄 수 있어요.",
    },
    opinions: [
      {
        id: "o4",
        author: "물감냄새",
        side: "con",
        text: "그리는 과정의 고민이 예술이라고 생각해요. 결과만 보면 그냥 이미지예요.",
        likes: 44,
        createdAt: at(12),
      },
      {
        id: "o5",
        author: "픽셀러",
        side: "pro",
        text: "카메라도 도구고 AI도 도구예요. 누가 어떤 의도로 썼는지가 중요하죠.",
        likes: 31,
        createdAt: at(12),
      },
    ],
  },
];

export function getTopic(id: string) {
  return topics.find((t) => t.id === id);
}

export function isOpen(topic: Topic, now = new Date()) {
  return new Date(topic.postedAt) <= now && now < new Date(topic.closesAt);
}

export function isUpcoming(topic: Topic, now = new Date()) {
  return now < new Date(topic.postedAt);
}
