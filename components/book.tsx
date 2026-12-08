"use client";

// 📖 나만의 책: 한 해 동안 적은 기록을 책 모양으로 모아 보고, 인쇄하거나 PDF로 저장합니다.

import { useState } from "react";
import { balanceLines, PhotoThumb } from "@/components/balance";
import { Garden } from "@/components/garden";
import { habitLabels } from "@/components/habits";
import { BackButton, ScreenTitle, softButton } from "@/components/ui";
import { siteTitle } from "@/data/site";
import type { DayEntry, Memo, StoreData } from "@/lib/day-store";
import { dayPoints, gardenStage, gardenTotals } from "@/lib/garden";

const NOTE_LABELS: { key: "thanks" | "hard" | "health"; label: string }[] = [
  { key: "thanks", label: "감사한 일" },
  { key: "hard", label: "힘들었던 일" },
  { key: "health", label: "건강 기록" },
];

function hasAnything(day: DayEntry | undefined, memos: Memo[]) {
  if (memos.length) return true;
  if (!day) return false;
  return (
    !!day.mood ||
    day.todos.some((t) => t.text.trim()) ||
    day.habits.length > 0 ||
    !!(day.thanks || day.hard || day.health) ||
    dayPoints(day) > 0
  );
}

function longDate(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "long" });
}

export function BookScreen({ data, today, onBack }: { data: StoreData; today: string; onBack: () => void }) {
  const thisYear = Number(today.slice(0, 4));
  const years = Array.from(
    new Set([thisYear, ...Object.keys(data.days).map((k) => Number(k.slice(0, 4))), ...data.memos.map((m) => Number(m.date.slice(0, 4)))]),
  ).sort((a, b) => b - a);
  const [year, setYear] = useState(thisYear);

  const dates = Array.from(
    new Set([...Object.keys(data.days), ...data.memos.map((m) => m.date)].filter((k) => k.startsWith(`${year}-`))),
  )
    .sort()
    .filter((k) => hasAnything(data.days[k], data.memos.filter((m) => m.date === k)));

  // 달별로 묶기
  const months = new Map<number, string[]>();
  for (const k of dates) {
    const m = Number(k.slice(5, 7));
    months.set(m, [...(months.get(m) ?? []), k]);
  }

  const totals = gardenTotals(data, `${year}-12-31`);
  const stage = gardenStage(totals.total);
  const photoCount = dates.reduce((n, k) => n + (data.days[k]?.balance.parenting.photoIds.length ?? 0), 0);

  return (
    <>
      <div className="no-print flex flex-col gap-4">
        <BackButton onClick={onBack} />
        <ScreenTitle title="📖 나만의 책" sub="한 해 동안 적은 기록을 책으로 모았어요. 인쇄하거나 PDF로 저장할 수 있어요." />
        <div className="flex flex-wrap items-center gap-2">
          {years.map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={year === y}
              onClick={() => setYear(y)}
              className={`min-h-11 rounded-2xl px-4 font-semibold ${year === y ? "bg-ink text-white" : "bg-white"}`}
            >
              {y}년
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          disabled={dates.length === 0}
          className={`${softButton} w-full bg-ink text-white`}
        >
          🖨️ 인쇄하기 · PDF로 저장
        </button>
        <p className="text-sm leading-relaxed text-mute">
          인쇄 창에서 대상(프린터)을 <b>PDF로 저장</b>으로 고르면 파일로 만들 수 있어요. 그 파일을 인쇄소나 포토북
          서비스에 맡기면 실제 종이책으로 만들 수 있어요. 크기는 A5(일반 다이어리 크기)에 맞춰져 있어요.
        </p>
      </div>

      {/* 여기부터 책 내용 (인쇄되는 부분) */}
      <article className="book font-serif">
        {/* 표지 */}
        <section className="book-cover rounded-[28px] bg-cream p-8 text-center shadow-[0_2px_14px_rgba(77,85,75,0.06)]">
          <p className="text-mute">{year}</p>
          <h1 className="mt-2 text-3xl font-bold">{siteTitle}</h1>
          <p className="mt-2 text-mute">오늘의 작은 실천이 모여 나만의 정원이 됩니다.</p>
          <div className="mx-auto mt-6 max-w-xs">
            <Garden totals={totals} />
          </div>
          <p className="mt-4">
            기록한 날 <b>{dates.length}일</b> · 육아 사진 <b>{photoCount}장</b> · 정원 {stage.icon} <b>{stage.name}</b>
          </p>
        </section>

        {dates.length === 0 ? (
          <p className="no-print mt-6 text-center text-mute">{year}년에는 아직 기록이 없어요.</p>
        ) : (
          Array.from(months.entries()).map(([month, keys]) => (
            <section key={month} className="book-month mt-8">
              <h2 className="book-month-title border-b-2 border-ink/15 pb-2 text-2xl font-bold">{month}월</h2>
              {keys.map((k) => (
                <BookDay key={k} date={k} day={data.days[k]} memos={data.memos.filter((m) => m.date === k)} />
              ))}
            </section>
          ))
        )}

        <p className="book-end mt-10 pb-4 text-center text-mute">— {year}년의 기록, 끝 —</p>
      </article>
    </>
  );
}

function BookDay({ date, day, memos }: { date: string; day?: DayEntry; memos: Memo[] }) {
  const todos = day?.todos.filter((t) => t.text.trim()) ?? [];
  const lines = day ? balanceLines(day) : [];
  const notes = day ? NOTE_LABELS.filter((n) => day[n.key]?.trim()) : [];
  const photos = day?.balance.parenting.photoIds ?? [];

  return (
    <div className="book-day mt-5 rounded-[24px] bg-white p-5 shadow-[0_2px_14px_rgba(77,85,75,0.06)]">
      <div className="flex items-baseline justify-between gap-2 border-b border-dashed border-ink/15 pb-2">
        <h3 className="text-lg font-bold">{longDate(date)}</h3>
        {day?.mood && <span className="text-2xl">{day.mood}</span>}
      </div>

      {todos.length > 0 && (
        <ul className="mt-3 flex flex-col gap-1">
          {todos.map((t) => (
            <li key={t.id}>
              <span className={t.done ? "line-through opacity-60" : ""}>
                {t.done ? "☑" : "☐"} {t.text}
              </span>
              {t.comment && <span className="ml-2 text-sm text-mute">— {t.comment}</span>}
            </li>
          ))}
        </ul>
      )}

      {day && day.habits.length > 0 && (
        <p className="mt-3 leading-relaxed">
          <span aria-hidden>🌷 </span>
          {habitLabels(day.habits).join(" · ")}
        </p>
      )}

      {lines.length > 0 && (
        <ul className="mt-3 flex flex-col gap-1">
          {lines.map((l) => (
            <li key={l.icon} className="leading-relaxed">
              <span aria-hidden>{l.icon} </span>
              {l.text}
            </li>
          ))}
        </ul>
      )}

      {photos.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {photos.map((id) => (
            <PhotoThumb key={id} id={id} small />
          ))}
        </div>
      )}

      {notes.length > 0 && (
        <dl className="mt-3 flex flex-col gap-1">
          {notes.map((n) => (
            <div key={n.key}>
              <dt className="inline text-sm font-semibold text-mute">{n.label} · </dt>
              <dd className="inline whitespace-pre-wrap">{day![n.key]}</dd>
            </div>
          ))}
        </dl>
      )}

      {memos.length > 0 && (
        <div className="mt-3 flex flex-col gap-1">
          {memos.map((m) => (
            <p key={m.id} className="whitespace-pre-wrap text-sm">
              💭 {m.text}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
