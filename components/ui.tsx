// 여러 화면이 함께 쓰는 작은 조각들 (카드, 제목, 입력칸 모양, 시간 고르기 등)

import type { ReactNode } from "react";

export type Tone = "leaf" | "sky" | "white" | "pink" | "beige" | "cream" | "sage";

export const TONE_BG: Record<Tone, string> = {
  leaf: "bg-leaf",
  sky: "bg-sky",
  white: "bg-white",
  pink: "bg-pink",
  beige: "bg-beige",
  cream: "bg-cream",
  sage: "bg-sage",
};

export function Card({
  tone = "white",
  children,
  labelledBy,
}: {
  tone?: Tone;
  children: ReactNode;
  labelledBy: string;
}) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={`${TONE_BG[tone]} rounded-[28px] p-6 shadow-[0_2px_14px_rgba(77,85,75,0.06)]`}
    >
      {children}
    </section>
  );
}

export function CardTitle({ id, children, side }: { id: string; children: ReactNode; side?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 id={id} className="text-xl font-bold">
        {children}
      </h2>
      {side}
    </div>
  );
}

export function ScreenTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-1">
      <h1 className="text-2xl font-bold">{title}</h1>
      {sub && <p className="mt-1 text-mute">{sub}</p>}
    </div>
  );
}

export function BackButton({ onClick, label = "돌아가기" }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="-ml-2 flex min-h-12 items-center gap-1 self-start rounded-2xl px-3 text-base font-semibold text-mute hover:bg-white/60"
    >
      <span aria-hidden>←</span> {label}
    </button>
  );
}

export const softButton =
  "min-h-12 rounded-2xl px-5 text-base font-semibold transition active:scale-[0.98] disabled:opacity-40";

export const fieldClass =
  "w-full rounded-2xl border border-ink/10 bg-white/80 px-4 py-3 text-base leading-relaxed placeholder:text-mute focus:border-ink/30 focus:outline-none focus:ring-4 focus:ring-ink/5";

export const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function formatDate(key: string, withWeekday = true) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("ko-KR", {
    month: "long",
    day: "numeric",
    ...(withWeekday ? { weekday: "long" } : {}),
  });
}

// 큼직한 체크 상자 (누르면 ✓)
export function CheckBox({
  checked,
  onChange,
  label,
  size = "size-7",
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  size?: string;
}) {
  return (
    <span className={`relative grid ${size} shrink-0 place-items-center`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-label={label}
        className={`peer ${size} cursor-pointer appearance-none rounded-lg border-2 border-ink/30 bg-white transition checked:border-ink checked:bg-ink`}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute text-base font-bold text-white opacity-0 peer-checked:opacity-100"
      >
        ✓
      </span>
    </span>
  );
}

// 시간(분) 고르기: − / + 단추와 자주 쓰는 시간 단추
export function MinutesPicker({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (minutes: number) => void;
  label: string;
}) {
  const set = (n: number) => onChange(Math.max(0, Math.min(24 * 60, n)));
  const h = Math.floor(value / 60);
  const m = value % 60;
  const shown = value === 0 ? "0분" : h > 0 ? `${h}시간${m ? ` ${m}분` : ""}` : `${m}분`;
  return (
    <div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => set(value - 10)}
          aria-label={`${label} 10분 줄이기`}
          className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/80 text-2xl font-semibold"
        >
          −
        </button>
        <p className="flex-1 text-center text-2xl font-bold tabular-nums" aria-live="polite">
          {shown}
        </p>
        <button
          type="button"
          onClick={() => set(value + 10)}
          aria-label={`${label} 10분 늘리기`}
          className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/80 text-2xl font-semibold"
        >
          +
        </button>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {[
          [15, "15분"],
          [30, "30분"],
          [60, "1시간"],
          [90, "1시간 반"],
        ].map(([n, text]) => (
          <button
            key={n}
            type="button"
            onClick={() => set(n as number)}
            aria-pressed={value === n}
            className={`min-h-10 rounded-xl px-3 text-sm font-semibold ${
              value === n ? "bg-ink text-white" : "bg-white/70"
            }`}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

// 이름표가 붙은 입력칸 묶음
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-base font-semibold">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

// 이름표가 붙은 묶음 (안에 단추가 여러 개 있을 때)
export function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="text-base font-semibold">{label}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}
