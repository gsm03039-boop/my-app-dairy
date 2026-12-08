// 오늘의 생활 회복 습관 5가지와, 컨디션에 따른 추천 규칙입니다.
// id는 저장할 때 쓰는 이름이라 바꾸지 마세요. (글자 label은 바꿔도 괜찮아요)

import type { Energy } from "@/lib/day-store";

export type Habit = { id: string; icon: string; label: string };
export type HabitGroup = { key: string; icon: string; name: string; tone: string; habits: Habit[] };

export const HABIT_GROUPS: HabitGroup[] = [
  {
    key: "sun",
    icon: "☀️",
    name: "햇빛 충전",
    tone: "bg-cream",
    habits: [
      { id: "curtain", icon: "🪟", label: "커튼 열기" },
      { id: "air", icon: "🌬️", label: "창문 열고 환기하기" },
      { id: "walk-out", icon: "🚶", label: "5~10분 산책하기" },
    ],
  },
  {
    key: "care",
    icon: "🥛",
    name: "나를 돌보는 시간",
    tone: "bg-sky",
    habits: [
      { id: "water", icon: "💧", label: "물 한 잔 마시기" },
      { id: "meal", icon: "🍚", label: "식사 챙겨 먹기" },
      { id: "wash", icon: "🫧", label: "세수 또는 샤워하기" },
    ],
  },
  {
    key: "body",
    icon: "🧘",
    name: "몸 깨우기",
    tone: "bg-leaf",
    habits: [
      { id: "stretch", icon: "🙆", label: "가벼운 스트레칭" },
      { id: "yoga", icon: "🧘", label: "요가하기" },
      { id: "walk", icon: "👟", label: "가볍게 걷기" },
    ],
  },
  {
    key: "mind",
    icon: "🌸",
    name: "마음 비우기",
    tone: "bg-pink",
    habits: [
      { id: "feeling", icon: "✏️", label: "오늘의 감정 한 줄 적기" },
      { id: "music", icon: "🎧", label: "좋아하는 음악 듣기" },
      { id: "tea", icon: "🍵", label: "따뜻한 차 마시기" },
      { id: "rest", icon: "🛋️", label: "조용히 휴식하기" },
    ],
  },
  {
    key: "people",
    icon: "💚",
    name: "사람과 연결하기",
    tone: "bg-beige",
    habits: [
      { id: "family", icon: "👨‍👩‍👧", label: "가족과 대화하기" },
      { id: "friend", icon: "📱", label: "친구에게 연락하기" },
      { id: "help", icon: "🤝", label: "주변 사람에게 도움 요청하기" },
    ],
  },
];

export const ALL_HABITS: Habit[] = HABIT_GROUPS.flatMap((g) => g.habits);
export const habitById = (id: string) => ALL_HABITS.find((h) => h.id === id);

export const ENERGY_OPTIONS: { key: Energy; icon: string; label: string; tone: string }[] = [
  { key: "low", icon: "🪫", label: "기운이 없어요", tone: "bg-beige" },
  { key: "mid", icon: "🙂", label: "보통이에요", tone: "bg-sky" },
  { key: "good", icon: "✨", label: "기운이 좋아요", tone: "bg-leaf" },
];

// 컨디션별 추천: 기운 없는 날은 가장 쉬운 1~2개, 보통인 날은 편안한 2~3개
export const RECOMMEND: Record<Energy, { ids: string[]; message: string }> = {
  low: { ids: ["water", "curtain"], message: "오늘은 이 중 하나면 충분해요." },
  mid: { ids: ["air", "meal", "stretch"], message: "편안한 것부터 골라 봐요." },
  good: { ids: [], message: "아래에서 하고 싶은 습관을 자유롭게 골라요." },
};
