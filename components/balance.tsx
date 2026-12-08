"use client";

// 나의 하루 밸런스 (육아 · 공부 · 운동 · 나 자신), 나의 정원 카드, 육아 앨범, 주간 성장 리포트

import { useEffect, useState } from "react";
import { Garden } from "@/components/garden";
import {
  BackButton,
  Card,
  CardTitle,
  CheckBox,
  Field,
  Group,
  MinutesPicker,
  ScreenTitle,
  fieldClass,
  formatDate,
  newId,
  softButton,
  TONE_BG,
  type Tone,
} from "@/components/ui";
import { emptyDay, updateArea, type AreaKey, type DayEntry, type StoreData } from "@/lib/day-store";
import {
  AREAS,
  areaPoints,
  dayPoints,
  formatMinutes,
  gardenStage,
  gardenTotals,
  weeklyReport,
} from "@/lib/garden";
import { readyFruits, total as fruitTotal } from "@/lib/village";
import { askToKeepStorage, deletePhoto, putPhoto, shrinkPhoto, usePhotoUrl } from "@/lib/photo-store";

export type Sub = AreaKey | "album" | "report" | "book" | "village";

const AREA_TONE: Record<AreaKey, Tone> = {
  parenting: "pink",
  study: "leaf",
  exercise: "sky",
  self: "beige",
};

// ───────── 나의 정원 카드 (홈 맨 위) ─────────

export function GardenCard({
  data,
  today,
  onOpen,
}: {
  data: StoreData;
  today: string;
  onOpen: (sub: Sub) => void;
}) {
  const totals = gardenTotals(data);
  const stage = gardenStage(totals.total);
  const todayDrops = dayPoints(data.days[today]);
  const ripe = fruitTotal(readyFruits(data)); // 딸 수 있는 열매

  return (
    <section
      aria-labelledby="garden-title"
      className="overflow-hidden rounded-[28px] bg-gradient-to-b from-sky to-cream shadow-[0_2px_14px_rgba(77,85,75,0.06)]"
    >
      <div className="px-6 pt-6">
        <div className="flex items-center justify-between gap-3">
          <h2 id="garden-title" className="text-xl font-bold">
            나의 정원
          </h2>
          <span className="shrink-0 rounded-full bg-white/80 px-3 py-1 text-sm font-semibold">
            {stage.icon} {stage.name}
          </span>
        </div>
        <p className="mt-1 text-mute">오늘의 작은 실천이 모여 나만의 정원이 됩니다.</p>
      </div>

      <div className="px-2">
        <Garden totals={totals} />
      </div>

      <div className="bg-white/60 px-6 py-4">
        <p className="font-semibold">
          {stage.hint}
          {stage.nextName && (
            <span className="font-normal text-mute">
              {" "}
              · {stage.nextName}까지 물방울 {stage.toNext}개
            </span>
          )}
        </p>
        <p className="mt-1 text-mute">
          오늘 준 물방울 💧 {todayDrops}개 · 지금까지 {totals.total}개
        </p>
        <button
          type="button"
          onClick={() => onOpen("village")}
          className={`${softButton} mt-3 flex w-full items-center justify-center gap-2 bg-ink text-white`}
        >
          🧺 열매 따기 · 꾸미기
          {ripe > 0 && (
            <span className="rounded-full bg-pink px-2 py-0.5 text-sm text-ink">딸 열매 {ripe}개</span>
          )}
        </button>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => onOpen("report")}
            className={`${softButton} flex-1 whitespace-nowrap bg-white px-3 text-ink`}
          >
            📊 주간 리포트
          </button>
          <button
            type="button"
            onClick={() => onOpen("book")}
            className={`${softButton} flex-1 whitespace-nowrap bg-white px-3 text-ink`}
          >
            📖 나만의 책
          </button>
        </div>
      </div>
    </section>
  );
}

// ───────── 오늘의 생활 밸런스 (네 칸) ─────────

function areaSummary(day: DayEntry, area: AreaKey): string {
  const b = day.balance;
  switch (area) {
    case "parenting": {
      const n = b.parenting.photoIds.length;
      if (!b.parenting.memo.trim() && n === 0) return "아직 기록 없음";
      return [b.parenting.memo.trim() ? "메모" : "", n ? `사진 ${n}장` : ""].filter(Boolean).join(" · ");
    }
    case "study":
      if (areaPoints(day, "study") === 0) return "아직 기록 없음";
      return [b.study.minutes ? formatMinutes(b.study.minutes) : "기록함", b.study.goalDone ? "목표 ✓" : ""]
        .filter(Boolean)
        .join(" · ");
    case "exercise":
      if (areaPoints(day, "exercise") === 0) return "아직 기록 없음";
      return [b.exercise.type || "운동", b.exercise.minutes ? formatMinutes(b.exercise.minutes) : "", b.exercise.done ? "완료 ✓" : ""]
        .filter(Boolean)
        .join(" · ");
    case "self":
      if (areaPoints(day, "self") === 0) return "아직 기록 없음";
      return [b.self.minutes ? `쉼 ${formatMinutes(b.self.minutes)}` : "기록함", b.self.goalDone ? "목표 ✓" : ""]
        .filter(Boolean)
        .join(" · ");
  }
}

export function BalanceGrid({
  day,
  onOpen,
}: {
  day: DayEntry;
  onOpen: (sub: Sub) => void;
}) {
  return (
    <section aria-labelledby="balance-title">
      <div className="mb-3 flex items-end justify-between px-1">
        <h2 id="balance-title" className="text-xl font-bold">
          오늘의 생활 밸런스
        </h2>
        <p className="text-sm text-mute">눌러서 기록해요</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {AREAS.map((a) => {
          const done = areaPoints(day, a.key) > 0;
          return (
            <button
              key={a.key}
              type="button"
              onClick={() => onOpen(a.key)}
              className={`${TONE_BG[AREA_TONE[a.key]]} relative flex min-h-32 flex-col items-start justify-between rounded-[24px] p-4 text-left shadow-[0_2px_14px_rgba(77,85,75,0.06)] transition active:scale-[0.98]`}
            >
              <span className="text-3xl" aria-hidden>
                {a.icon}
              </span>
              <span>
                <span className="block text-lg font-bold">{a.name}</span>
                <span className={`block text-sm ${done ? "font-semibold" : "text-mute"}`}>
                  {areaSummary(day, a.key)}
                </span>
              </span>
              {done && (
                <span className="absolute right-3 top-3 text-lg" aria-label="오늘 기록함">
                  💧
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

// ───────── 영역별 기록 화면 ─────────

export function AreaScreen({
  area,
  data,
  today,
  onBack,
  onOpen,
}: {
  area: AreaKey;
  data: StoreData;
  today: string;
  onBack: () => void;
  onOpen: (sub: Sub) => void;
}) {
  const info = AREAS.find((a) => a.key === area)!;
  const day = data.days[today] ?? emptyDay();
  return (
    <>
      <BackButton onClick={onBack} label="홈으로" />
      <ScreenTitle title={`${info.icon} ${info.name}`} sub={`기록하면 정원에 ${info.plant}이(가) 자라요.`} />
      {area === "parenting" && <ParentingForm day={day} today={today} onOpen={onOpen} />}
      {area === "study" && <StudyForm day={day} today={today} />}
      {area === "exercise" && <ExerciseForm day={day} today={today} />}
      {area === "self" && <SelfForm day={day} today={today} />}
      <p className="px-1 text-center text-mute">쓰는 대로 저장돼요.</p>
    </>
  );
}

// 👶 육아
function ParentingForm({ day, today, onOpen }: { day: DayEntry; today: string; onOpen: (sub: Sub) => void }) {
  const p = day.balance.parenting;
  const [busy, setBusy] = useState(false);
  const [viewer, setViewer] = useState<number | null>(null);

  const addPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    askToKeepStorage();
    const ids: string[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      try {
        const blob = await shrinkPhoto(file);
        const id = newId();
        await putPhoto(id, blob);
        ids.push(id);
      } catch {
        // 한 장이 실패해도 나머지는 계속 저장합니다.
      }
    }
    if (ids.length) updateArea(today, "parenting", { photoIds: [...p.photoIds, ...ids] });
    setBusy(false);
  };

  const removePhoto = (id: string) => {
    updateArea(today, "parenting", { photoIds: p.photoIds.filter((x) => x !== id) });
    deletePhoto(id).catch(() => {});
  };

  return (
    <>
      <Card tone="pink" labelledBy="parenting-memo">
        <CardTitle id="parenting-memo">오늘의 육아 메모</CardTitle>
        <textarea
          value={p.memo}
          onChange={(e) => updateArea(today, "parenting", { memo: e.target.value })}
          rows={4}
          placeholder="아이와 함께한 오늘의 순간을 적어 보세요"
          aria-label="오늘의 육아 메모"
          className={`${fieldClass} mt-4 resize-none`}
        />
      </Card>

      <Card tone="white" labelledBy="parenting-photos">
        <CardTitle id="parenting-photos" side={<span className="text-sm text-mute">{p.photoIds.length}장</span>}>
          📷 오늘의 사진
        </CardTitle>
        {p.photoIds.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {p.photoIds.map((id, i) => (
              <PhotoThumb key={id} id={id} onClick={() => setViewer(i)} />
            ))}
          </div>
        )}
        <label
          className={`${softButton} mt-4 flex w-full cursor-pointer items-center justify-center gap-2 border-2 border-dashed border-ink/15 bg-pink/50 ${
            busy ? "pointer-events-none opacity-60" : ""
          }`}
        >
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => {
              addPhotos(e.target.files);
              e.target.value = "";
            }}
          />
          {busy ? "사진 저장 중…" : "＋ 사진 추가 (여러 장 가능)"}
        </label>
      </Card>

      <button
        type="button"
        onClick={() => onOpen("album")}
        className={`${softButton} w-full bg-white text-ink shadow-[0_2px_14px_rgba(77,85,75,0.06)]`}
      >
        📔 육아 앨범 보기
      </button>

      {viewer !== null && (
        <PhotoViewer ids={p.photoIds} start={viewer} onClose={() => setViewer(null)} onDelete={removePhoto} />
      )}
    </>
  );
}

// 📚 공부
function StudyForm({ day, today }: { day: DayEntry; today: string }) {
  const s = day.balance.study;
  const set = (patch: Partial<typeof s>) => updateArea(today, "study", patch);
  return (
    <>
      <Card tone="leaf" labelledBy="study-goal">
        <CardTitle id="study-goal">오늘의 공부 목표</CardTitle>
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/70 px-4">
          <CheckBox checked={s.goalDone} onChange={() => set({ goalDone: !s.goalDone })} label="공부 목표 달성" />
          <input
            value={s.goal}
            onChange={(e) => set({ goal: e.target.value })}
            placeholder="예: 자격증 2강 듣기"
            aria-label="공부 목표"
            className={`min-w-0 flex-1 bg-transparent py-4 text-lg placeholder:text-mute focus:outline-none ${
              s.goalDone ? "text-mute line-through" : ""
            }`}
          />
        </div>
      </Card>
      <Card tone="white" labelledBy="study-time">
        <CardTitle id="study-time">공부한 시간</CardTitle>
        <div className="mt-4">
          <MinutesPicker value={s.minutes} onChange={(m) => set({ minutes: m })} label="공부 시간" />
        </div>
      </Card>
      <Card tone="white" labelledBy="study-notes">
        <CardTitle id="study-notes">오늘의 공부 기록</CardTitle>
        <div className="mt-4 flex flex-col gap-4">
          <Field label="오늘 배운 내용">
            <textarea
              value={s.learned}
              onChange={(e) => set({ learned: e.target.value })}
              rows={3}
              placeholder="새로 알게 된 것 한 가지"
              className={`${fieldClass} resize-none bg-cream`}
            />
          </Field>
          <Field label="복습할 내용">
            <textarea
              value={s.review}
              onChange={(e) => set({ review: e.target.value })}
              rows={2}
              placeholder="다음에 다시 볼 것"
              className={`${fieldClass} resize-none bg-cream`}
            />
          </Field>
        </div>
      </Card>
    </>
  );
}

// 🧘 운동
const EXERCISE_TYPES = ["걷기", "요가", "스트레칭", "러닝", "홈트", "자전거", "수영"];
const CONDITIONS = ["😌 개운해요", "💪 가뿐해요", "🙂 보통", "😣 뻐근해요", "😮‍💨 지쳤어요"];

function ExerciseForm({ day, today }: { day: DayEntry; today: string }) {
  const e = day.balance.exercise;
  const set = (patch: Partial<typeof e>) => updateArea(today, "exercise", patch);
  const custom = e.type && !EXERCISE_TYPES.includes(e.type) ? e.type : "";
  return (
    <>
      <Card tone="sky" labelledBy="ex-done">
        <div className="flex items-center gap-4">
          <CheckBox checked={e.done} onChange={() => set({ done: !e.done })} label="운동 완료" size="size-9" />
          <h2 id="ex-done" className={`text-xl font-bold ${e.done ? "text-mute line-through" : ""}`}>
            오늘 운동 완료!
          </h2>
        </div>
      </Card>
      <Card tone="white" labelledBy="ex-type">
        <CardTitle id="ex-type">운동 종류</CardTitle>
        <div className="mt-4 flex flex-wrap gap-2">
          {EXERCISE_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={e.type === t}
              onClick={() => set({ type: e.type === t ? "" : t })}
              className={`min-h-11 rounded-2xl px-4 font-semibold transition ${
                e.type === t ? "bg-ink text-white" : "bg-sky"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <input
          value={custom}
          onChange={(ev) => set({ type: ev.target.value })}
          placeholder="직접 입력 (예: 필라테스)"
          aria-label="운동 종류 직접 입력"
          className={`${fieldClass} mt-3 bg-cream`}
        />
      </Card>
      <Card tone="white" labelledBy="ex-time">
        <CardTitle id="ex-time">운동 시간</CardTitle>
        <div className="mt-4">
          <MinutesPicker value={e.minutes} onChange={(m) => set({ minutes: m })} label="운동 시간" />
        </div>
      </Card>
      <Card tone="white" labelledBy="ex-cond">
        <CardTitle id="ex-cond">운동 후 컨디션</CardTitle>
        <div className="mt-4 flex flex-wrap gap-2">
          {CONDITIONS.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={e.condition === c}
              onClick={() => set({ condition: e.condition === c ? "" : c })}
              className={`min-h-11 rounded-2xl px-4 font-semibold transition ${
                e.condition === c ? "bg-leaf ring-2 ring-ink/25" : "bg-cream"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <input
          value={e.note}
          onChange={(ev) => set({ note: ev.target.value })}
          placeholder="한 줄 메모 (예: 허리가 시원해짐)"
          aria-label="컨디션 메모"
          className={`${fieldClass} mt-3 bg-cream`}
        />
      </Card>
    </>
  );
}

// 🌷 나 자신
function SelfForm({ day, today }: { day: DayEntry; today: string }) {
  const m = day.balance.self;
  const set = (patch: Partial<typeof m>) => updateArea(today, "self", patch);
  return (
    <>
      <Card tone="beige" labelledBy="self-goal">
        <CardTitle id="self-goal">나만의 작은 목표</CardTitle>
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/70 px-4">
          <CheckBox checked={m.goalDone} onChange={() => set({ goalDone: !m.goalDone })} label="작은 목표 달성" />
          <input
            value={m.goal}
            onChange={(e) => set({ goal: e.target.value })}
            placeholder="예: 커피 한 잔 여유롭게 마시기"
            aria-label="나만의 작은 목표"
            className={`min-w-0 flex-1 bg-transparent py-4 text-lg placeholder:text-mute focus:outline-none ${
              m.goalDone ? "text-mute line-through" : ""
            }`}
          />
        </div>
      </Card>
      <Card tone="white" labelledBy="self-notes">
        <CardTitle id="self-notes">나를 위한 시간</CardTitle>
        <div className="mt-4 flex flex-col gap-4">
          <Field label="오늘 나를 위해 한 일">
            <textarea
              value={m.forMe}
              onChange={(e) => set({ forMe: e.target.value })}
              rows={2}
              placeholder="작은 것도 좋아요"
              className={`${fieldClass} resize-none bg-cream`}
            />
          </Field>
          <Field label="휴식 · 취미 기록">
            <textarea
              value={m.rest}
              onChange={(e) => set({ rest: e.target.value })}
              rows={2}
              placeholder="예: 낮잠 20분, 뜨개질"
              className={`${fieldClass} resize-none bg-cream`}
            />
          </Field>
          <Group label="쉼 · 취미에 쓴 시간">
            <MinutesPicker value={m.minutes} onChange={(n) => set({ minutes: n })} label="나를 위한 시간" />
          </Group>
        </div>
      </Card>
    </>
  );
}

// ───────── 사진 ─────────

export function PhotoThumb({ id, onClick, small = false }: { id: string; onClick?: () => void; small?: boolean }) {
  const url = usePhotoUrl(id);
  const box = `aspect-square w-full overflow-hidden rounded-2xl bg-cream ${small ? "rounded-xl" : ""}`;
  const img = url ? (
    // eslint-disable-next-line @next/next/no-img-element -- 브라우저 안에 저장된 사진(blob:)이라 next/image를 쓰지 않아요
    <img src={url} alt="육아 사진" className="size-full object-cover" />
  ) : null;
  if (!onClick) return <div className={box}>{img}</div>;
  return (
    <button type="button" onClick={onClick} aria-label="사진 크게 보기" className={`${box} transition active:scale-[0.97]`}>
      {img}
    </button>
  );
}

function BigPhoto({ id }: { id: string }) {
  const url = usePhotoUrl(id);
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element -- 브라우저 안에 저장된 사진(blob:)
    <img src={url} alt="육아 사진 크게 보기" className="max-h-[70dvh] max-w-full rounded-2xl object-contain" />
  ) : (
    <p className="text-white/80">사진을 불러오는 중…</p>
  );
}

// 사진 크게 보기 (화면 전체)
export function PhotoViewer({
  ids,
  start,
  onClose,
  onDelete,
}: {
  ids: string[];
  start: number;
  onClose: () => void;
  onDelete?: (id: string) => void;
}) {
  const [index, setIndex] = useState(start);
  const [confirm, setConfirm] = useState(false);
  const safe = Math.min(index, ids.length - 1);
  const id = ids[safe];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
      if (e.key === "ArrowRight") setIndex((i) => Math.min(ids.length - 1, i + 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ids.length, onClose]);

  if (!id) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="사진 크게 보기"
      className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-ink/90 p-4"
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()} className="flex flex-col items-center gap-4">
        <BigPhoto id={id} />
        <div className="flex items-center gap-3 text-white">
          <button
            type="button"
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            disabled={safe === 0}
            aria-label="이전 사진"
            className="grid size-12 place-items-center rounded-2xl bg-white/15 text-2xl disabled:opacity-30"
          >
            ‹
          </button>
          <span className="min-w-16 text-center tabular-nums">
            {safe + 1} / {ids.length}
          </span>
          <button
            type="button"
            onClick={() => setIndex((i) => Math.min(ids.length - 1, i + 1))}
            disabled={safe === ids.length - 1}
            aria-label="다음 사진"
            className="grid size-12 place-items-center rounded-2xl bg-white/15 text-2xl disabled:opacity-30"
          >
            ›
          </button>
        </div>
        <div className="flex gap-2">
          {onDelete &&
            (confirm ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(id);
                    setConfirm(false);
                    if (ids.length <= 1) onClose();
                  }}
                  className={`${softButton} bg-pink text-ink`}
                >
                  정말 지우기
                </button>
                <button type="button" onClick={() => setConfirm(false)} className={`${softButton} bg-white/15 text-white`}>
                  취소
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setConfirm(true)} className={`${softButton} bg-white/15 text-white`}>
                이 사진 지우기
              </button>
            ))}
          <button type="button" onClick={onClose} className={`${softButton} bg-white text-ink`}>
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}

// ───────── 육아 앨범 ─────────

export function AlbumScreen({ data, onBack }: { data: StoreData; onBack: () => void }) {
  const [viewer, setViewer] = useState<{ ids: string[]; start: number } | null>(null);
  const days = Object.entries(data.days)
    .filter(([, d]) => d.balance.parenting.memo.trim() || d.balance.parenting.photoIds.length)
    .sort(([a], [b]) => (a < b ? 1 : -1));

  return (
    <>
      <BackButton onClick={onBack} />
      <ScreenTitle title="📔 육아 앨범" sub="아이와 함께한 날들을 날짜별로 모았어요." />
      {days.length === 0 ? (
        <Card tone="pink" labelledBy="album-empty">
          <CardTitle id="album-empty">아직 비어 있어요</CardTitle>
          <p className="mt-2 text-mute">홈 → 👶 육아에서 메모와 사진을 남기면 여기에 모여요.</p>
        </Card>
      ) : (
        days.map(([date, d]) => {
          const p = d.balance.parenting;
          return (
            <Card key={date} tone="white" labelledBy={`album-${date}`}>
              <CardTitle id={`album-${date}`} side={p.photoIds.length > 0 && <span className="text-sm text-mute">사진 {p.photoIds.length}장</span>}>
                {formatDate(date)}
              </CardTitle>
              {p.memo.trim() && <p className="mt-3 whitespace-pre-wrap rounded-2xl bg-pink/60 px-4 py-3">{p.memo}</p>}
              {p.photoIds.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {p.photoIds.map((id, i) => (
                    <PhotoThumb key={id} id={id} onClick={() => setViewer({ ids: p.photoIds, start: i })} />
                  ))}
                </div>
              )}
            </Card>
          );
        })
      )}
      {viewer && <PhotoViewer ids={viewer.ids} start={viewer.start} onClose={() => setViewer(null)} />}
    </>
  );
}

// ───────── 주간 성장 리포트 ─────────

export function WeeklyReportScreen({ data, today, onBack }: { data: StoreData; today: string; onBack: () => void }) {
  const r = weeklyReport(data, today);
  const rows: { icon: string; name: string; tone: string; main: string; sub: string }[] = [
    { icon: "👶", name: "육아 기록", tone: "bg-pink", main: `${r.parentingDays}번`, sub: `사진 ${r.photos}장` },
    { icon: "📚", name: "공부", tone: "bg-leaf", main: `${r.studyDays}일`, sub: formatMinutes(r.studyMinutes) },
    { icon: "🧘", name: "운동", tone: "bg-sky", main: `${r.exerciseDays}일`, sub: formatMinutes(r.exerciseMinutes) },
    { icon: "🌷", name: "나를 위한 시간", tone: "bg-beige", main: formatMinutes(r.selfMinutes), sub: `${r.selfDays}일 돌봄` },
  ];
  return (
    <>
      <BackButton onClick={onBack} />
      <ScreenTitle
        title="📊 주간 성장 리포트"
        sub={`${formatDate(r.start, false)} ~ ${formatDate(r.end, false)}`}
      />
      <div className="grid grid-cols-2 gap-3">
        {rows.map((row) => (
          <div key={row.name} className={`${row.tone} rounded-[24px] p-4 shadow-[0_2px_14px_rgba(77,85,75,0.06)]`}>
            <p className="text-sm font-semibold">
              <span aria-hidden>{row.icon} </span>
              {row.name}
            </p>
            <p className="mt-2 text-2xl font-bold">{row.main}</p>
            <p className="text-sm text-mute">{row.sub}</p>
          </div>
        ))}
      </div>

      <Card tone="white" labelledBy="week-strip">
        <CardTitle id="week-strip">이번 주 물방울</CardTitle>
        <div className="mt-4 grid grid-cols-7 gap-1 text-center">
          {r.days.map((key, i) => {
            const n = dayPoints(data.days[key]);
            return (
              <div key={key} className="flex flex-col items-center gap-1">
                <span className="text-sm text-mute">{["월", "화", "수", "목", "금", "토", "일"][i]}</span>
                <span
                  className={`grid size-10 place-items-center rounded-2xl text-sm font-semibold ${
                    n > 0 ? "bg-leaf" : "bg-cream text-mute"
                  } ${key === today ? "ring-2 ring-ink/25" : ""}`}
                >
                  {n > 0 ? n : "·"}
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-4">
          이번 주 물방울 <b>{r.points}개</b> · 정원은 지금{" "}
          <b>
            {r.stage.icon} {r.stage.name}
          </b>{" "}
          단계예요.
        </p>
      </Card>

      <section className="rounded-[28px] bg-gradient-to-br from-leaf to-sky p-6 text-center shadow-[0_2px_14px_rgba(77,85,75,0.06)]">
        <p className="text-3xl" aria-hidden>
          🌱
        </p>
        <p className="mt-3 text-lg font-semibold leading-relaxed">{r.cheer}</p>
      </section>
    </>
  );
}

// 캘린더 · 책에서 쓰는 하루 밸런스 요약 줄
export function balanceLines(day: DayEntry): { icon: string; text: string }[] {
  const b = day.balance;
  const lines: { icon: string; text: string }[] = [];
  if (areaPoints(day, "parenting") > 0)
    lines.push({
      icon: "👶",
      text: [b.parenting.memo.trim(), b.parenting.photoIds.length ? `(사진 ${b.parenting.photoIds.length}장)` : ""]
        .filter(Boolean)
        .join(" "),
    });
  if (areaPoints(day, "study") > 0)
    lines.push({
      icon: "📚",
      text: [
        b.study.goal && `${b.study.goalDone ? "✓" : "○"} ${b.study.goal}`,
        b.study.minutes ? formatMinutes(b.study.minutes) : "",
        b.study.learned && `배운 것: ${b.study.learned}`,
        b.study.review && `복습: ${b.study.review}`,
      ]
        .filter(Boolean)
        .join(" · "),
    });
  if (areaPoints(day, "exercise") > 0)
    lines.push({
      icon: "🧘",
      text: [
        b.exercise.type,
        b.exercise.minutes ? formatMinutes(b.exercise.minutes) : "",
        b.exercise.done ? "완료 ✓" : "",
        b.exercise.condition,
        b.exercise.note,
      ]
        .filter(Boolean)
        .join(" · "),
    });
  if (areaPoints(day, "self") > 0)
    lines.push({
      icon: "🌷",
      text: [
        b.self.goal && `${b.self.goalDone ? "✓" : "○"} ${b.self.goal}`,
        b.self.forMe,
        b.self.rest,
        b.self.minutes ? `쉼 ${formatMinutes(b.self.minutes)}` : "",
      ]
        .filter(Boolean)
        .join(" · "),
    });
  return lines;
}
