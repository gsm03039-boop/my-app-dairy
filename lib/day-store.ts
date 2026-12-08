// 기록을 이 브라우저 안(localStorage)에 저장하고 읽어 오는 곳입니다.
// localStorage: 브라우저가 사이트마다 따로 가지고 있는 작은 저장 공간입니다.
// 새로고침하거나 브라우저를 껐다 켜도 남아 있습니다. (다른 컴퓨터와는 공유되지 않습니다.)

import { useMemo, useSyncExternalStore } from "react";

export type Mood = "😊" | "😐" | "😔" | "🥰" | "😴";

export type Todo = {
  id: string;
  text: string;
  done: boolean;
  comment?: string; // 끝낸 뒤 남기는 한 줄 코멘트
};

export type Memo = { id: string; text: string; date: string; createdAt: string };

// 하루 밸런스: 육아 · 공부 · 운동 · 나 자신 네 영역
export type AreaKey = "parenting" | "study" | "exercise" | "self";

export type Balance = {
  parenting: { memo: string; photoIds: string[] }; // 사진 자체는 photo-store(IndexedDB)에 따로 저장
  study: { learned: string; minutes: number; review: string; goal: string; goalDone: boolean };
  exercise: { type: string; minutes: number; done: boolean; condition: string; note: string };
  self: { forMe: string; rest: string; minutes: number; goal: string; goalDone: boolean };
};

export const emptyBalance = (): Balance => ({
  parenting: { memo: "", photoIds: [] },
  study: { learned: "", minutes: 0, review: "", goal: "", goalDone: false },
  exercise: { type: "", minutes: 0, done: false, condition: "", note: "" },
  self: { forMe: "", rest: "", minutes: 0, goal: "", goalDone: false },
});

export type DayEntry = {
  todos: Todo[];
  mood: Mood | null;
  thanks: string; // 오늘의 감사한 일
  hard: string; // 오늘의 힘들었던 일
  health: string; // 오늘의 내 건강 기록
  balance: Balance;
  habits: string[]; // 오늘 챙긴 생활 회복 습관 (lib/habits.ts의 id). 날짜마다 따로라 새 날엔 비어 있어요
  energy: Energy | null; // 오늘의 컨디션
};

export type Energy = "low" | "mid" | "good";

export type StoreData = {
  days: Record<string, DayEntry>; // 날짜("2026-12-08")마다 한 칸
  memos: Memo[]; // 머릿속 비우기 메모 (새것이 앞)
  restMode: boolean; // 🤍 아무것도 못 하는 날 모드 (직접 끌 때까지 유지)
  savedComforts: string[]; // 마음에 들어 저장한 위로 문장
  village: Village; // 🧺 열매로 꾸미는 나의 마을
};

// 🧺 나의 마을: 정원에서 딴 열매와 꾸미기 물건
// 가진 열매 수는 따로 저장하지 않고 "딴 열매 − 산 물건 값"으로 매번 셉니다. (lib/village.ts)
export type Fruit = "berry" | "apple" | "orange" | "blossom";

export type Village = {
  harvested: Record<Fruit, number>; // 지금까지 딴 열매
  owned: string[]; // 산 물건 id
  hat: string | null; // 쓰고 있는 모자
  outfit: string | null; // 입고 있는 옷 색 (null이면 기본 연두)
  item: string | null; // 손에 든 것
  house: string | null; // 집 (null이면 기본 집)
  decos: string[]; // 정원에 놓은 장식 (놓은 순서대로)
};

export const emptyVillage = (): Village => ({
  harvested: { berry: 0, apple: 0, orange: 0, blossom: 0 },
  owned: [],
  hat: null,
  outfit: null,
  item: null,
  house: null,
  decos: [],
});

const STORAGE_KEY = "my-little-day:v1";
const CHANGE_EVENT = "my-little-day:change";

export const emptyDay = (): DayEntry => ({
  todos: [],
  mood: null,
  thanks: "",
  hard: "",
  health: "",
  balance: emptyBalance(),
  habits: [],
  energy: null,
});

// 예전에 저장한 하루 기록에 새 칸이 없어도 빈칸으로 채워 둡니다.
function fillDay(day: Partial<DayEntry>): DayEntry {
  const base = emptyDay();
  const b = day.balance ?? ({} as Partial<Balance>);
  return {
    ...base,
    ...day,
    balance: {
      parenting: { ...base.balance.parenting, ...b.parenting },
      study: { ...base.balance.study, ...b.study },
      exercise: { ...base.balance.exercise, ...b.exercise },
      self: { ...base.balance.self, ...b.self },
    },
  };
}

const emptyStore = (): StoreData => ({
  days: {},
  memos: [],
  restMode: false,
  savedComforts: [],
  village: emptyVillage(),
});

function parse(raw: string | null): StoreData {
  if (!raw) return emptyStore();
  try {
    const data = JSON.parse(raw) as Partial<StoreData>;
    const days: Record<string, DayEntry> = {};
    for (const [date, day] of Object.entries(data.days ?? {})) days[date] = fillDay(day);
    return {
      days,
      memos: data.memos ?? [],
      restMode: data.restMode ?? false,
      savedComforts: data.savedComforts ?? [],
      village: {
        ...emptyVillage(),
        ...data.village,
        harvested: { ...emptyVillage().harvested, ...data.village?.harvested },
      },
    };
  } catch {
    return emptyStore();
  }
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange); // 다른 탭에서 바꿨을 때
  window.addEventListener(CHANGE_EVENT, onChange); // 이 탭에서 바꿨을 때
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

// 저장된 기록을 읽습니다. 서버에서 화면을 만들 때는 저장 공간이 없으므로 null입니다.
export function useStore(): StoreData | null {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw() ?? "",
    () => null,
  );
  return useMemo(() => (raw === null ? null : parse(raw)), [raw]);
}

// 기록을 고쳐서 저장합니다.
export function updateStore(change: (data: StoreData) => StoreData) {
  const next = change(parse(readRaw()));
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 저장 공간이 꽉 찼거나 막혀 있으면 조용히 넘어갑니다.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

// 하루치 기록 하나만 고칩니다.
export function updateDay(date: string, change: (day: DayEntry) => DayEntry) {
  updateStore((data) => ({
    ...data,
    days: { ...data.days, [date]: change(data.days[date] ?? emptyDay()) },
  }));
}

// 하루 밸런스의 한 영역만 고칩니다. 예: updateArea(today, "study", { minutes: 30 })
export function updateArea<K extends AreaKey>(date: string, area: K, patch: Partial<Balance[K]>) {
  updateDay(date, (d) => ({
    ...d,
    balance: { ...d.balance, [area]: { ...d.balance[area], ...patch } },
  }));
}

// 날짜를 "2026-12-08" 모양 글자로 바꿉니다. (내 컴퓨터 시간 기준)
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function subscribeMinute(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000); // 자정이 지나면 날짜가 바뀌도록
  return () => window.clearInterval(timer);
}

// 오늘 날짜 글자. 서버에서는 null입니다.
export function useToday(): string | null {
  return useSyncExternalStore(
    subscribeMinute,
    () => toDateKey(new Date()),
    () => null,
  );
}
