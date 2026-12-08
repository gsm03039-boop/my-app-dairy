"use client";

// 🌷 오늘의 생활 회복 습관 5가지
// 하고 싶은 것만 골라 체크해요. 다 하지 않아도 괜찮아요.

import { useState } from "react";
import { updateDay, type DayEntry, type Energy } from "@/lib/day-store";
import { ENERGY_OPTIONS, HABIT_GROUPS, RECOMMEND, habitById, type Habit } from "@/lib/habits";

function HabitRow({ habit, checked, onToggle }: { habit: Habit; checked: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={`flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 text-left text-lg transition active:scale-[0.99] ${
        checked ? "bg-ink text-white" : "bg-white/80"
      }`}
    >
      <span className="text-2xl" aria-hidden>
        {habit.icon}
      </span>
      <span className="flex-1">{habit.label}</span>
      <span
        aria-hidden
        className={`grid size-8 shrink-0 place-items-center rounded-full text-base font-bold ${
          checked ? "bg-white text-ink" : "border-2 border-ink/20"
        }`}
      >
        {checked ? "✓" : ""}
      </span>
    </button>
  );
}

export function HabitsCard({ day, today }: { day: DayEntry; today: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const done = new Set(day.habits);
  const count = day.habits.length;

  const toggle = (id: string) =>
    updateDay(today, (d) => ({
      ...d,
      habits: d.habits.includes(id) ? d.habits.filter((h) => h !== id) : [...d.habits, id],
    }));

  const setEnergy = (energy: Energy) =>
    updateDay(today, (d) => ({ ...d, energy: d.energy === energy ? null : energy }));

  const recommend = day.energy ? RECOMMEND[day.energy] : null;

  return (
    <section
      aria-labelledby="habits-title"
      className="rounded-[28px] bg-leaf p-6 shadow-[0_2px_14px_rgba(77,85,75,0.06)]"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="habits-title" className="text-xl font-bold">
          오늘의 생활 회복 습관 <span aria-hidden>🌷</span>
        </h2>
        {count > 0 && (
          <span className="shrink-0 rounded-full bg-white/80 px-3 py-1 text-sm font-semibold">
            ✓ {count}개 챙김
          </span>
        )}
      </div>
      <p className="mt-1 text-mute">하고 싶은 것만 골라요. 하나만 해도 충분해요.</p>

      {/* 오늘의 컨디션 */}
      <div className="mt-5">
        <p className="font-semibold">오늘 컨디션은 어때요?</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {ENERGY_OPTIONS.map((o) => {
            const on = day.energy === o.key;
            return (
              <button
                key={o.key}
                type="button"
                aria-pressed={on}
                onClick={() => setEnergy(o.key)}
                className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl transition ${
                  on ? `${o.tone} ring-2 ring-ink/30` : "bg-white/70"
                }`}
              >
                <span className="text-2xl" aria-hidden>
                  {o.icon}
                </span>
                <span className={`whitespace-nowrap text-sm ${on ? "font-bold" : ""}`}>{o.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 컨디션에 맞춘 추천 */}
      {recommend && (
        <div className="mt-4 rounded-2xl bg-white/60 p-4">
          <p className="font-semibold">
            <span aria-hidden>💡 </span>
            {recommend.message}
          </p>
          {recommend.ids.length > 0 && (
            <div className="mt-3 flex flex-col gap-2">
              {recommend.ids.map((id) => {
                const h = habitById(id);
                return h ? <HabitRow key={id} habit={h} checked={done.has(id)} onToggle={() => toggle(id)} /> : null;
              })}
            </div>
          )}
        </div>
      )}

      {/* 다섯 가지 영역: 누르면 펼쳐져요 */}
      <div className="mt-4 flex flex-col gap-2">
        {HABIT_GROUPS.map((g) => {
          const isOpen = open === g.key;
          const n = g.habits.filter((h) => done.has(h.id)).length;
          return (
            <div key={g.key} className={`${g.tone} overflow-hidden rounded-2xl`}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : g.key)}
                className="flex min-h-16 w-full items-center gap-3 px-4 text-left"
              >
                <span className="text-3xl" aria-hidden>
                  {g.icon}
                </span>
                <span className="flex-1 text-lg font-bold">{g.name}</span>
                {n > 0 && (
                  <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-sm font-semibold">✓ {n}</span>
                )}
                <span aria-hidden className={`text-mute transition ${isOpen ? "rotate-180" : ""}`}>
                  ▾
                </span>
              </button>
              {isOpen && (
                <div className="flex flex-col gap-2 px-3 pb-3">
                  {g.habits.map((h) => (
                    <HabitRow key={h.id} habit={h} checked={done.has(h.id)} onToggle={() => toggle(h.id)} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {count > 0 && (
        <p className="mt-4 text-center font-semibold">
          오늘 {count}가지를 챙겼어요 <span aria-hidden>🌱</span>
        </p>
      )}
    </section>
  );
}

// 캘린더 · 책에서 보여 줄 "그날 챙긴 습관" 이름들
export function habitLabels(ids: string[]): string[] {
  return ids.map((id) => habitById(id)).filter((h): h is Habit => !!h).map((h) => `${h.icon} ${h.label}`);
}
