"use client";

// my little day 앱 화면 전체입니다.
// 버튼을 누르고 글을 쓰는 화면이라 브라우저에서 움직이는 "클라이언트 컴포넌트"로 만듭니다.

import { useState, useSyncExternalStore } from "react";
import { sampleActivities } from "@/data/sample-activities";
import { siteTitle } from "@/data/site";
import {
  emptyDay,
  toDateKey,
  updateDay,
  updateStore,
  useStore,
  useToday,
  type DayEntry,
  type Mood,
  type StoreData,
} from "@/lib/day-store";
import {
  Card,
  CardTitle,
  ScreenTitle,
  fieldClass,
  formatDate,
  newId,
  softButton,
} from "@/components/ui";
import {
  AlbumScreen,
  AreaScreen,
  BalanceGrid,
  GardenCard,
  PhotoThumb,
  WeeklyReportScreen,
  balanceLines,
  type Sub,
} from "@/components/balance";
import { BookScreen } from "@/components/book";
import { HabitsCard, habitLabels } from "@/components/habits";
import { SafetyNotice } from "@/components/mind";
import { VillageScreen } from "@/components/village";
import { soundsUnsafe } from "@/lib/mind";
import { dayPoints } from "@/lib/garden";

type Tab = "home" | "records" | "habits" | "calendar" | "me";

const TABS: { id: Tab; icon: string; label: string }[] = [
  { id: "home", icon: "🏠", label: "홈" },
  { id: "records", icon: "📝", label: "기록" },
  { id: "habits", icon: "🌷", label: "습관" },
  { id: "calendar", icon: "📅", label: "캘린더" },
  { id: "me", icon: "♡", label: "마이페이지" },
];

const MOODS: { emoji: Mood; label: string }[] = [
  { emoji: "😊", label: "좋아요" },
  { emoji: "😐", label: "보통" },
  { emoji: "😔", label: "울적해" },
  { emoji: "🥰", label: "행복해" },
  { emoji: "😴", label: "졸려요" },
];

// 지금 시각 ("오후 3:42"). 1초마다 확인하고, 서버에서는 null입니다.
function subscribeSecond(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000);
  return () => window.clearInterval(timer);
}
function useClock(): string | null {
  return useSyncExternalStore(
    subscribeSecond,
    () => new Date().toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" }),
    () => null,
  );
}


// ───────────────────────── 앱 전체 틀 ─────────────────────────

export default function DayApp() {
  const data = useStore();
  const today = useToday();
  const [tab, setTab] = useState<Tab>("home");
  const [sub, setSub] = useState<Sub | null>(null); // 홈 안의 세부 화면 (육아·공부·운동·나 자신·앨범·리포트·책)
  const clock = useClock();

  const openSub = (next: Sub) => {
    setSub(next);
    window.scrollTo({ top: 0 });
  };
  const closeSub = () => {
    setSub(null);
    window.scrollTo({ top: 0 });
  };

  const ready = data !== null && today !== null;

  return (
    <div className="app-shell mx-auto flex min-h-dvh w-full max-w-lg flex-col px-5 pb-32 pt-6">
      <header className="no-print flex items-center justify-between">
        <p className="text-lg font-bold tracking-tight">{siteTitle}</p>
        <div className="text-right">
          <p className="text-base text-mute">{today ? formatDate(today) : ""}</p>
          <p className="text-base font-semibold tabular-nums">{clock ?? ""}</p>
        </div>
      </header>

      <main className="mt-5 flex flex-col gap-5">
        {!ready ? (
          <p className="py-20 text-center text-mute">기록장을 펼치는 중…</p>
        ) : sub === "album" ? (
          <AlbumScreen data={data} onBack={closeSub} />
        ) : sub === "report" ? (
          <WeeklyReportScreen data={data} today={today} onBack={closeSub} />
        ) : sub === "village" ? (
          <VillageScreen data={data} onBack={closeSub} />
        ) : sub === "book" ? (
          <BookScreen data={data} today={today} onBack={closeSub} />
        ) : sub ? (
          <AreaScreen area={sub} data={data} today={today} onBack={closeSub} onOpen={openSub} />
        ) : tab === "home" ? (
          <HomeScreen
            data={data}
            today={today}
            onOpenRecords={() => setTab("records")}
            onOpen={openSub}
          />
        ) : tab === "records" ? (
          <RecordsScreen data={data} onOpen={openSub} />
        ) : tab === "habits" ? (
          <HabitsCard day={data.days[today] ?? emptyDay()} today={today} />
        ) : tab === "calendar" ? (
          <CalendarScreen data={data} today={today} />
        ) : (
          <MyScreen data={data} onOpen={openSub} />
        )}
      </main>

      <BottomNav
        current={tab}
        onChange={(t) => {
          setTab(t);
          setSub(null);
        }}
      />
    </div>
  );
}

// ───────────────────────── 홈 ─────────────────────────

function HomeScreen({
  data,
  today,
  onOpenRecords,
  onOpen,
}: {
  data: StoreData;
  today: string;
  onOpenRecords: () => void;
  onOpen: (sub: Sub) => void;
}) {
  const day = data.days[today] ?? emptyDay();
  const todayMemoCount = data.memos.filter((m) => m.date === today).length;

  return (
    <>
      {/* 가장 먼저 나의 정원 → 오늘의 생활 밸런스 → 원래 있던 오늘 카드들 */}
      <GardenCard data={data} today={today} onOpen={onOpen} />
      <BalanceGrid day={day} onOpen={onOpen} />

      <div className="px-1 pt-3">
        <h1 className="text-[28px] font-bold leading-tight">
          오늘도 천천히 <span aria-hidden>🌱</span>
        </h1>
        <p className="mt-1 text-lg text-mute">하나씩 해도 충분해요.</p>
      </div>

      <HabitsCard day={day} today={today} />
      <MemoCard today={today} todayCount={todayMemoCount} onOpenRecords={onOpenRecords} />
      <MoodCard day={day} today={today} />
      <NotesCard day={day} today={today} />
    </>
  );
}

// 포춘쿠키 문장: 적은 말에 들어 있는 낱말을 보고 짧고 담백한 한 줄을 고릅니다.
// (바깥 서비스 없이 이 파일 안의 문장에서만 고릅니다.)
const FORTUNES: { words: string[]; lines: string[] }[] = [
  {
    words: ["피곤", "졸려", "지쳐", "지침", "힘들", "녹초", "잠"],
    lines: ["쉬는 것도 할 일이에요.", "오늘은 여기까지면 충분해요.", "물 한 잔 마시고 가요."],
  },
  {
    words: ["불안", "걱정", "긴장", "무서", "초조", "떨려"],
    lines: ["하나씩 하면 돼요.", "지금 할 수 있는 것 하나만.", "적었으니 이제 내려놓아요."],
  },
  {
    words: ["우울", "슬퍼", "슬프", "외로", "울적", "눈물", "속상"],
    lines: ["그런 날도 있어요.", "오늘은 천천히 가도 돼요.", "내일은 또 다른 날이에요."],
  },
  {
    words: ["화나", "짜증", "답답", "억울", "열받"],
    lines: ["잠깐 숨 한 번 고르고 가요.", "적었으니 반은 덜었어요.", "바람 한 번 쐬고 와요."],
  },
  {
    words: ["좋", "행복", "기뻐", "기쁘", "신나", "뿌듯", "설레"],
    lines: ["좋은 날이네요.", "오늘의 기분, 기억해 둬요.", "이대로 가면 돼요."],
  },
];

const ANY_FORTUNE = ["하나씩 해도 충분해요.", "머릿속이 한결 가벼워졌어요.", "적어 둔 것만으로도 잘했어요.", "오늘도 천천히."];

function pickFortune(text: string) {
  const group = FORTUNES.find((g) => g.words.some((w) => text.includes(w)));
  const lines = group ? group.lines : ANY_FORTUNE;
  return lines[Math.floor(Math.random() * lines.length)];
}

// ② 머릿속 비우기
function MemoCard({
  today,
  todayCount,
  onOpenRecords,
}: {
  today: string;
  todayCount: number;
  onOpenRecords: () => void;
}) {
  const [text, setText] = useState("");
  const [fortune, setFortune] = useState<string | null>(null);
  const [unsafe, setUnsafe] = useState(false); // 위험한 말이 보이면 위로 문장 대신 도움받을 곳을 먼저 보여 줘요

  const save = () => {
    const value = text.trim();
    if (!value) return;
    updateStore((data) => ({
      ...data,
      memos: [{ id: newId(), text: value, date: today, createdAt: new Date().toISOString() }, ...data.memos],
    }));
    setText("");
    if (soundsUnsafe(value)) {
      setUnsafe(true);
      setFortune(null);
    } else {
      setUnsafe(false);
      setFortune(pickFortune(value));
    }
  };

  return (
    <Card tone="sky" labelledBy="memo-title">
      <CardTitle id="memo-title">
        <span aria-hidden>💭 </span>머릿속 비우기
      </CardTitle>
      <p className="mt-2 text-mute">생각이나 지금 기분을 일단 적어보세요.</p>

      <div className="mt-3 flex items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          placeholder="예: 좀 피곤해, 과제 걱정돼"
          aria-label="머릿속 비우기 메모"
          className={`${fieldClass} resize-none`}
        />
        <button
          type="button"
          onClick={save}
          disabled={!text.trim()}
          className={`${softButton} shrink-0 bg-ink text-white`}
        >
          저장
        </button>
      </div>

      {unsafe && (
        <div className="mt-3">
          <SafetyNotice />
        </div>
      )}

      {/* 포춘쿠키: 저장하면 카드 안에 조용히 나타납니다 (팝업 아님) */}
      {fortune && (
        <div role="status" className="mt-3 flex items-center gap-3 rounded-2xl bg-white/80 py-2 pl-4 pr-2">
          <span className="text-xl" aria-hidden>
            🥠
          </span>
          <p className="flex-1">{fortune}</p>
          <button
            type="button"
            onClick={() => setFortune(null)}
            aria-label="포춘쿠키 닫기"
            className="grid size-9 shrink-0 place-items-center rounded-xl text-mute hover:bg-ink/5"
          >
            ×
          </button>
        </div>
      )}

      {todayCount > 0 && (
        <button
          type="button"
          onClick={onOpenRecords}
          className="mt-2 min-h-11 text-left text-mute underline-offset-4 hover:underline"
        >
          오늘 비운 생각 {todayCount}개 보기
        </button>
      )}
    </Card>
  );
}

// ③ 오늘의 기분
function MoodCard({ day, today }: { day: DayEntry; today: string }) {
  return (
    <Card tone="white" labelledBy="mood-title">
      <CardTitle id="mood-title">오늘 나의 기분은?</CardTitle>
      <div className="mt-4 grid grid-cols-5 gap-2">
        {MOODS.map((m) => {
          const selected = day.mood === m.emoji;
          return (
            <button
              key={m.emoji}
              type="button"
              aria-pressed={selected}
              aria-label={m.label}
              onClick={() => updateDay(today, (d) => ({ ...d, mood: selected ? null : m.emoji }))}
              className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl transition ${
                selected
                  ? "scale-105 bg-leaf ring-2 ring-ink/25"
                  : "bg-ivory opacity-70 hover:opacity-100"
              }`}
            >
              <span className="text-3xl" aria-hidden>
                {m.emoji}
              </span>
              <span className={`whitespace-nowrap text-xs ${selected ? "font-semibold" : "text-mute"}`}>{m.label}</span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

// ④ 오늘의 작은 기록
const NOTE_FIELDS: { key: "thanks" | "hard" | "health"; label: string; placeholder: string }[] = [
  { key: "thanks", label: "오늘의 감사한 일", placeholder: "작은 것도 좋아요" },
  { key: "hard", label: "오늘의 힘들었던 일", placeholder: "적어 두면 조금 가벼워져요" },
  { key: "health", label: "오늘의 내 건강 기록", placeholder: "예: 7시간 잠, 물 5잔, 두통 조금" },
];

function NotesCard({ day, today }: { day: DayEntry; today: string }) {
  return (
    <Card tone="white" labelledBy="notes-title">
      <CardTitle id="notes-title">오늘의 작은 기록</CardTitle>
      <p className="mt-2 text-mute">쓰는 대로 저장돼요.</p>
      <div className="mt-4 flex flex-col gap-4">
        {NOTE_FIELDS.map((f) => (
          <div key={f.key}>
            <label className="block">
              <span className="text-base font-semibold">{f.label}</span>
              <textarea
                value={day[f.key]}
                onChange={(e) => {
                  const value = e.target.value;
                  updateDay(today, (d) => ({ ...d, [f.key]: value }));
                }}
                rows={2}
                placeholder={f.placeholder}
                className={`${fieldClass} mt-2 resize-none bg-ivory/60`}
              />
            </label>
            {soundsUnsafe(day[f.key]) && (
              <div className="mt-2">
                <SafetyNotice />
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

// ───────────────────────── 기록 ─────────────────────────

function RecordsScreen({ data, onOpen }: { data: StoreData; onOpen: (sub: Sub) => void }) {
  const noteDays = Object.entries(data.days)
    .filter(([, d]) => d.thanks || d.hard || d.health || d.mood || dayPoints(d) > 0)
    .sort(([a], [b]) => (a < b ? 1 : -1));

  return (
    <>
      <ScreenTitle title="기록" sub="지금까지 적어 둔 것들이에요." />

      <div className="grid grid-cols-3 gap-2">
        {(
          [
            ["album", "📔", "육아 앨범", "bg-pink"],
            ["report", "📊", "주간 리포트", "bg-leaf"],
            ["book", "📖", "나만의 책", "bg-cream"],
          ] as const
        ).map(([key, icon, label, tone]) => (
          <button
            key={key}
            type="button"
            onClick={() => onOpen(key)}
            className={`${tone} flex min-h-20 flex-col items-center justify-center gap-1 rounded-[20px] font-semibold shadow-[0_2px_14px_rgba(77,85,75,0.06)] transition active:scale-[0.98]`}
          >
            <span className="text-2xl" aria-hidden>
              {icon}
            </span>
            <span className="text-sm">{label}</span>
          </button>
        ))}
      </div>

      <Card tone="sky" labelledBy="memos-title">
        <CardTitle id="memos-title">
          <span aria-hidden>💭 </span>비운 생각
        </CardTitle>
        {data.memos.length === 0 ? (
          <p className="mt-3 text-mute">아직 없어요. 홈에서 생각을 비워 보세요.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-2">
            {data.memos.map((memo) => (
              <li key={memo.id} className="flex items-start gap-2 rounded-2xl bg-white/70 py-3 pl-4 pr-1">
                <div className="flex-1">
                  <p className="whitespace-pre-wrap text-base">{memo.text}</p>
                  <p className="mt-1 text-sm text-mute">{formatDate(memo.date, false)}</p>
                </div>
                <button
                  type="button"
                  aria-label="이 메모 지우기"
                  onClick={() =>
                    updateStore((d) => ({ ...d, memos: d.memos.filter((m) => m.id !== memo.id) }))
                  }
                  className="grid size-11 shrink-0 place-items-center rounded-xl text-xl text-mute hover:bg-ink/5"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {noteDays.map(([date, d]) => (
        <DaySummary key={date} date={date} day={d} />
      ))}

      <Card tone="white" labelledBy="sample-title">
        <CardTitle
          id="sample-title"
          side={<span className="shrink-0 rounded-full bg-leaf px-3 py-1 text-sm font-semibold">예시</span>}
        >
          예전 기록
        </CardTitle>
        <ul className="mt-4 flex flex-col gap-2">
          {sampleActivities.map((a) => (
            <li key={a.id} className="rounded-2xl bg-ivory p-4">
              <p className="flex flex-wrap items-center gap-2 text-sm text-mute">
                <span className="rounded-md bg-sky px-2 py-0.5 font-semibold text-ink">{a.category}</span>
                <time dateTime={a.date}>{a.date}</time>
              </p>
              <p className="mt-2 text-lg font-semibold">{a.title}</p>
              <p className="mt-1 text-mute">{a.memo}</p>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}

function DaySummary({ date, day }: { date: string; day: DayEntry }) {
  const id = `day-${date}`;
  const rows = NOTE_FIELDS.filter((f) => day[f.key]);
  const lines = balanceLines(day);
  const photos = day.balance.parenting.photoIds;
  return (
    <Card tone="white" labelledBy={id}>
      <CardTitle id={id} side={day.mood && <span className="text-3xl">{day.mood}</span>}>
        {formatDate(date)}
      </CardTitle>
      {lines.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2">
          {lines.map((l) => (
            <li key={l.icon} className="rounded-2xl bg-cream px-4 py-2.5">
              <span aria-hidden>{l.icon} </span>
              {l.text}
            </li>
          ))}
        </ul>
      )}
      {photos.length > 0 && (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {photos.map((pid) => (
            <PhotoThumb key={pid} id={pid} small />
          ))}
        </div>
      )}
      {rows.length === 0 ? (
        lines.length === 0 && <p className="mt-2 text-mute">기분만 남긴 날이에요.</p>
      ) : (
        <dl className="mt-3 flex flex-col gap-3">
          {rows.map((f) => (
            <div key={f.key}>
              <dt className="text-sm font-semibold text-mute">{f.label}</dt>
              <dd className="mt-0.5 whitespace-pre-wrap text-base">{day[f.key]}</dd>
            </div>
          ))}
        </dl>
      )}
    </Card>
  );
}

// ───────────────────────── 캘린더 ─────────────────────────

function CalendarScreen({ data, today }: { data: StoreData; today: string }) {
  const [y, m] = today.split("-").map(Number);
  const [view, setView] = useState({ year: y, month: m - 1 });
  const [picked, setPicked] = useState(today);

  const first = new Date(view.year, view.month, 1);
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const blanks = first.getDay();
  const cells = [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => toDateKey(new Date(view.year, view.month, i + 1))),
  ];

  const move = (step: number) =>
    setView((v) => {
      const d = new Date(v.year, v.month + step, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const pickedDay = data.days[picked];
  const pickedMemos = data.memos.filter((mm) => mm.date === picked);

  return (
    <>
      <ScreenTitle title="캘린더" sub="날짜를 누르면 그날의 기록을 다시 볼 수 있어요." />
      <Card tone="white" labelledBy="cal-title">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => move(-1)} aria-label="이전 달" className="grid size-12 place-items-center rounded-2xl text-xl hover:bg-ivory">
            ‹
          </button>
          <h2 id="cal-title" className="text-xl font-bold">
            {view.year}년 {view.month + 1}월
          </h2>
          <button type="button" onClick={() => move(1)} aria-label="다음 달" className="grid size-12 place-items-center rounded-2xl text-xl hover:bg-ivory">
            ›
          </button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center text-sm text-mute">
          {["일", "월", "화", "수", "목", "금", "토"].map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-7 gap-1">
          {cells.map((key, i) => {
            if (!key) return <span key={`b${i}`} />;
            const d = data.days[key];
            const hasMemo = data.memos.some((mm) => mm.date === key);
            const hasAny = !!(d && (d.mood || d.todos.length || d.habits.length || d.thanks || d.hard || d.health || dayPoints(d) > 0)) || hasMemo;
            const isToday = key === today;
            const isPicked = key === picked;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPicked(key)}
                aria-pressed={isPicked}
                aria-label={formatDate(key)}
                className={`flex aspect-square flex-col items-center justify-center rounded-2xl text-base transition ${
                  isPicked ? "bg-leaf ring-2 ring-ink/20" : isToday ? "bg-sky" : "hover:bg-ivory"
                }`}
              >
                <span className={isToday ? "font-bold" : ""}>{Number(key.slice(8))}</span>
                <span className="h-5 text-base leading-5" aria-hidden>
                  {d?.mood ?? (hasAny ? "·" : "")}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {pickedDay || pickedMemos.length > 0 ? (
        <>
          {pickedDay && <DaySummary date={picked} day={pickedDay} />}
          {pickedDay && pickedDay.habits.length > 0 && (
            <Card tone="leaf" labelledBy="picked-habits">
              <CardTitle id="picked-habits">그날 챙긴 습관 🌷</CardTitle>
              <ul className="mt-3 flex flex-wrap gap-2">
                {habitLabels(pickedDay.habits).map((label) => (
                  <li key={label} className="rounded-full bg-white/80 px-3 py-1.5">
                    {label}
                  </li>
                ))}
              </ul>
            </Card>
          )}
          {pickedDay && pickedDay.todos.length > 0 && (
            <Card tone="leaf" labelledBy="picked-todos">
              <CardTitle id="picked-todos">그날의 할 일</CardTitle>
              <ul className="mt-3 flex flex-col gap-1">
                {pickedDay.todos.map((t) => (
                  <li key={t.id} className="text-base">
                    <span className={t.done ? "text-mute line-through" : ""}>
                      {t.done ? "✓ " : "○ "}
                      {t.text}
                    </span>
                    {t.comment && <p className="ml-5 mt-0.5 text-sm text-mute">💬 {t.comment}</p>}
                  </li>
                ))}
              </ul>
            </Card>
          )}
          {pickedMemos.length > 0 && (
            <Card tone="sky" labelledBy="picked-memos">
              <CardTitle id="picked-memos">그날 비운 생각</CardTitle>
              <ul className="mt-3 flex flex-col gap-2">
                {pickedMemos.map((mm) => (
                  <li key={mm.id} className="whitespace-pre-wrap rounded-2xl bg-white/70 px-4 py-3 text-base">
                    {mm.text}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      ) : (
        <p className="px-1 text-mute">{formatDate(picked)}에는 아직 기록이 없어요.</p>
      )}
    </>
  );
}

// ───────────────────────── 마이페이지 ─────────────────────────

function MyScreen({ data, onOpen }: { data: StoreData; onOpen: (sub: Sub) => void }) {
  const days = Object.values(data.days);
  const stats = [
    { label: "기록한 날", value: `${days.filter((d) => d.mood || d.todos.length || d.habits.length || d.thanks || d.hard || d.health || dayPoints(d) > 0).length}일`, tone: "bg-leaf" },
    { label: "챙긴 습관", value: `${days.reduce((n, d) => n + d.habits.length, 0)}개`, tone: "bg-sky" },
    { label: "비운 생각", value: `${data.memos.length}개`, tone: "bg-white" },
  ];
  return (
    <>
      <ScreenTitle title="마이페이지" sub="천천히 쌓인 나의 하루들이에요." />
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className={`${s.tone} rounded-[24px] p-4 text-center shadow-[0_2px_14px_rgba(77,85,75,0.06)]`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="mt-1 text-sm text-mute">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => onOpen("report")} className={`${softButton} min-h-16 bg-leaf`}>
          📊 주간 성장 리포트
        </button>
        <button type="button" onClick={() => onOpen("book")} className={`${softButton} min-h-16 bg-cream`}>
          📖 나만의 책 만들기
        </button>
      </div>
      <Card tone="white" labelledBy="about-title">
        <CardTitle id="about-title">기록은 어디에 저장되나요?</CardTitle>
        <p className="mt-3 leading-relaxed text-mute">
          지금 쓰는 이 브라우저 안에 저장돼요. 글은 localStorage에, 사진은 IndexedDB에 담겨요. 새로고침해도 남아 있지만,
          다른 기기나 다른 브라우저에서는 보이지 않아요. 브라우저의 &quot;사이트 데이터 삭제&quot;를 하면 함께 지워지니,
          소중한 기록은 📖 나만의 책에서 PDF로 저장해 두세요.
        </p>
      </Card>
    </>
  );
}

// ───────────────────────── 하단 메뉴 ─────────────────────────

function BottomNav({ current, onChange }: { current: Tab; onChange: (tab: Tab) => void }) {
  return (
    <nav
      aria-label="메뉴"
      className="no-print fixed inset-x-0 bottom-0 z-10 border-t border-ink/5 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5 gap-1 px-2 py-2">
        {TABS.map((t) => {
          const active = t.id === current;
          return (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => {
                  onChange(t.id);
                  window.scrollTo({ top: 0 });
                }}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-16 w-full flex-col items-center justify-center gap-0.5 rounded-2xl transition ${
                  active ? "bg-leaf font-semibold" : "text-mute hover:bg-ivory"
                }`}
              >
                <span className="text-xl leading-6" aria-hidden>
                  {t.icon}
                </span>
                <span className="text-xs">{t.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
