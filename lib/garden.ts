// 기록을 정원 점수로 바꾸는 규칙과, 주간 리포트 계산입니다.
// 점수는 저장하지 않고, 저장된 기록에서 매번 다시 셉니다. (기록을 지우면 정원도 그만큼 줄어요)

import { toDateKey, type AreaKey, type DayEntry, type StoreData } from "@/lib/day-store";

export const AREAS: { key: AreaKey; icon: string; name: string; plant: string }[] = [
  { key: "parenting", icon: "👶", name: "육아", plant: "분홍 꽃" },
  { key: "study", icon: "📚", name: "공부", plant: "새싹과 나무" },
  { key: "exercise", icon: "🧘", name: "운동", plant: "튼튼한 잎과 꽃" },
  { key: "self", icon: "🌷", name: "나 자신", plant: "파스텔 꽃" },
];

// 하루에 한 영역이 받는 물방울(점수)
export function areaPoints(day: DayEntry | undefined, area: AreaKey): number {
  if (!day) return 0;
  const b = day.balance;
  switch (area) {
    case "parenting": {
      const p = b.parenting;
      return (p.memo.trim() ? 1 : 0) + (p.photoIds.length > 0 ? 1 : 0);
    }
    case "study": {
      const s = b.study;
      const wrote = s.learned.trim() || s.review.trim() || s.minutes > 0;
      return (wrote ? 1 : 0) + (s.goalDone ? 1 : 0);
    }
    case "exercise": {
      const e = b.exercise;
      const wrote = e.type.trim() || e.minutes > 0 || e.condition;
      return (wrote ? 1 : 0) + (e.done ? 1 : 0);
    }
    case "self": {
      const m = b.self;
      const wrote = m.forMe.trim() || m.rest.trim() || m.minutes > 0;
      return (wrote ? 1 : 0) + (m.goalDone ? 1 : 0);
    }
  }
}

export const dayPoints = (day: DayEntry | undefined) =>
  AREAS.reduce((n, a) => n + areaPoints(day, a.key), 0);

export type GardenTotals = Record<AreaKey, number> & { total: number };

export function gardenTotals(data: StoreData, untilDate?: string): GardenTotals {
  const t = { parenting: 0, study: 0, exercise: 0, self: 0, total: 0 };
  for (const [date, day] of Object.entries(data.days)) {
    if (untilDate && date > untilDate) continue;
    for (const a of AREAS) {
      const p = areaPoints(day, a.key);
      t[a.key] += p;
      t.total += p;
    }
  }
  return t;
}

// 정원 전체 단계
export const STAGES = [
  { min: 0, name: "씨앗", icon: "🌰", hint: "첫 기록을 하면 싹이 터요." },
  { min: 1, name: "새싹", icon: "🌱", hint: "작은 싹이 올라왔어요." },
  { min: 4, name: "꽃봉오리", icon: "🌿", hint: "봉오리가 맺히기 시작했어요." },
  { min: 10, name: "꽃 피는 정원", icon: "🌸", hint: "첫 꽃이 피었어요." },
  { min: 25, name: "풍성한 정원", icon: "🌳", hint: "나무와 꽃이 가득해요." },
];

export function gardenStage(total: number) {
  let index = 0;
  STAGES.forEach((s, i) => {
    if (total >= s.min) index = i;
  });
  const next = STAGES[index + 1];
  return { index, ...STAGES[index], toNext: next ? next.min - total : 0, nextName: next?.name };
}

// 영역별 식물: 3점마다 식물이 하나 더 자라고, 각 식물은 1(새싹) → 2(봉오리) → 3(활짝) 단계로 큽니다.
export const PLANTS_PER_AREA = 5;
export function plantGrowths(points: number): number[] {
  const list: number[] = [];
  for (let k = 0; k < PLANTS_PER_AREA; k++) {
    const g = Math.max(0, Math.min(3, points - 3 * k));
    if (g > 0) list.push(g);
  }
  return list;
}

// ───────── 주간 리포트 ─────────

// 월요일부터 일요일까지
export function weekRange(todayKey: string) {
  const [y, m, d] = todayKey.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const fromMonday = (date.getDay() + 6) % 7;
  const start = new Date(y, m - 1, d - fromMonday);
  const days = Array.from({ length: 7 }, (_, i) =>
    toDateKey(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)),
  );
  return { start: days[0], end: days[6], days };
}

export function weeklyReport(data: StoreData, todayKey: string) {
  const { start, end, days } = weekRange(todayKey);
  let parentingDays = 0;
  let photos = 0;
  let studyDays = 0;
  let studyMinutes = 0;
  let exerciseDays = 0;
  let exerciseMinutes = 0;
  let selfDays = 0;
  let selfMinutes = 0;
  let points = 0;

  for (const key of days) {
    const day = data.days[key];
    if (!day) continue;
    const b = day.balance;
    if (areaPoints(day, "parenting") > 0) parentingDays++;
    photos += b.parenting.photoIds.length;
    if (areaPoints(day, "study") > 0) studyDays++;
    studyMinutes += b.study.minutes;
    if (areaPoints(day, "exercise") > 0) exerciseDays++;
    exerciseMinutes += b.exercise.minutes;
    if (areaPoints(day, "self") > 0) selfDays++;
    selfMinutes += b.self.minutes;
    points += dayPoints(day);
  }

  const stage = gardenStage(gardenTotals(data, end).total);
  const activeAreas = [parentingDays, studyDays, exerciseDays, selfDays].filter((n) => n > 0).length;

  const cheer =
    points === 0
      ? "이번 주는 쉬어 가는 주였어요. 씨앗은 서두르지 않고 기다려 줘요."
      : activeAreas >= 3
        ? "이번 주도 정말 수고했어요. 완벽하지 않아도 괜찮아요. 당신의 정원은 조금씩 자라고 있어요."
        : "작은 기록도 정원에는 큰 물 한 모금이에요. 다음 주도 천천히 함께해요.";

  return {
    start,
    end,
    days,
    parentingDays,
    photos,
    studyDays,
    studyMinutes,
    exerciseDays,
    exerciseMinutes,
    selfDays,
    selfMinutes,
    points,
    stage,
    cheer,
  };
}

export function formatMinutes(min: number) {
  if (min <= 0) return "0분";
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}시간${m ? ` ${m}분` : ""}` : `${m}분`;
}
