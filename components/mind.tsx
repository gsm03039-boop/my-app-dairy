"use client";

// 🤍 마음 돌봄 센터
// 무언가를 해내게 하는 곳이 아니라, 아무것도 할 수 없을 때 안전하게 쉬고 도움을 찾는 곳이에요.
// 이 앱은 진단하거나 치료하지 않고, 전문 상담을 대신하지 않습니다.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { softButton } from "@/components/ui";
import { updateStore, type StoreData } from "@/lib/day-store";
import {
  COMFORT_SENTENCES,
  CONTACTS,
  EMOTIONS,
  HELP_MESSAGES,
  OFFICIAL_LINKS,
  REST_ACTIONS,
  soundsUnsafe,
} from "@/lib/mind";

export type MindPage = "main" | "breath" | "senses" | "comfort" | "music" | "help" | "safety";

const setRestMode = (on: boolean) => updateStore((d) => ({ ...d, restMode: on }));

const bigCard = "rounded-[28px] p-6 shadow-[0_2px_14px_rgba(77,85,75,0.06)]";

function TopBar({ onBack, label = "돌아가기" }: { onBack: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onBack}
      className="-ml-2 flex min-h-12 items-center gap-1 self-start rounded-2xl px-3 text-base font-semibold text-mute hover:bg-white/60"
    >
      <span aria-hidden>←</span> {label}
    </button>
  );
}

// ───────── 늘 보이는 안전 안내 줄 ─────────

export function SafetyStrip({ onOpen }: { onOpen?: () => void }) {
  return (
    <div className="rounded-2xl bg-white/80 p-4">
      <p className="font-semibold">많이 위험하다고 느껴지면 혼자 견디지 마세요.</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <a href="tel:109" className={`${softButton} grid place-items-center bg-ink px-2 text-white`}>
          📞 109
        </a>
        <a href="tel:112" className={`${softButton} grid place-items-center bg-white px-2 text-ink ring-1 ring-ink/15`}>
          112
        </a>
        <a href="tel:119" className={`${softButton} grid place-items-center bg-white px-2 text-ink ring-1 ring-ink/15`}>
          119
        </a>
      </div>
      {onOpen && (
        <button type="button" onClick={onOpen} className="mt-3 min-h-11 w-full text-center font-semibold underline underline-offset-4">
          도움받을 곳 더 보기
        </button>
      )}
    </div>
  );
}

// 적은 글에서 위험한 말이 보일 때, 위로 문장 대신 보여 주는 안내
export function SafetyNotice({ onOpenHelp }: { onOpenHelp?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl bg-white p-4 ring-2 ring-pink">
      <p className="font-bold">적어 준 말이 마음에 걸려요.</p>
      <p className="mt-1 leading-relaxed">
        지금 많이 힘들다면 혼자 견디지 말고, 믿을 수 있는 사람에게 바로 알려 주세요. 자살예방상담전화 <b>109</b>는
        24시간 연결돼요. 지금 위험한 상황이라면 <b>112</b>, <b>119</b>에 연락해 주세요.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href="tel:109" className={`${softButton} grid place-items-center bg-ink text-white`}>
          📞 109에 전화하기
        </a>
        {onOpenHelp && (
          <button type="button" onClick={onOpenHelp} className={`${softButton} bg-pink text-ink`}>
            도움 요청하기
          </button>
        )}
      </div>
    </div>
  );
}

// ───────── 마음 돌봄 센터 ─────────

export function MindCenter({
  data,
  onClose,
  startPage = "main",
}: {
  data: StoreData;
  onClose: () => void;
  startPage?: MindPage;
}) {
  const [page, setPage] = useState<MindPage>(startPage);
  const go = (p: MindPage) => {
    setPage(p);
    window.scrollTo({ top: 0 });
  };
  const back = () => go("main");

  if (page === "breath") return <BreathGuide onBack={back} />;
  if (page === "senses") return <SensesGuide onBack={back} onHelp={() => go("safety")} />;
  if (page === "comfort") return <ComfortSentences data={data} onBack={back} />;
  if (page === "music") return <MindMusic onBack={back} />;
  if (page === "help") return <HelpRequest onBack={back} />;
  if (page === "safety") return <SafetyPage onBack={back} onHelp={() => go("help")} />;

  return (
    <>
      <TopBar onBack={onClose} label="닫기" />
      <section className={`${bigCard} bg-gradient-to-b from-sky to-cream`}>
        <h1 className="text-2xl font-bold leading-snug">
          괜찮아요.
          <br />
          여기서 잠깐 쉬어 가요.
        </h1>
        <p className="mt-2 text-lg text-mute">지금 마음과 가까운 걸 하나 골라요. 안 골라도 괜찮아요.</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          {EMOTIONS.map((e) => (
            <button
              key={e.key}
              type="button"
              onClick={() => {
                if (e.rest) {
                  setRestMode(true);
                  onClose();
                } else {
                  go("breath");
                }
              }}
              className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl bg-white/85 px-2 text-center transition active:scale-[0.98]"
            >
              <span className="text-3xl" aria-hidden>
                {e.icon}
              </span>
              <span className="font-semibold">{e.label}</span>
            </button>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={() => go("help")}
        className={`${softButton} min-h-16 w-full bg-pink text-lg text-ink shadow-[0_2px_14px_rgba(77,85,75,0.06)]`}
      >
        🤝 감정 고르지 않고 바로 도움받기
      </button>

      <button
        type="button"
        onClick={() => go("safety")}
        className={`${softButton} min-h-16 w-full bg-white text-lg text-ink ring-2 ring-pink`}
      >
        🆘 나를 해칠 것 같은 생각이 들어요
      </button>

      <section aria-labelledby="mind-tools" className="flex flex-col gap-3">
        <h2 id="mind-tools" className="px-1 text-xl font-bold">
          마음 진정 도우미
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ["breath", "🌬️", "숨 고르기", "bg-sky"],
              ["senses", "🖐️", "오감 안정하기", "bg-leaf"],
              ["comfort", "💌", "위로 문장", "bg-pink"],
              ["music", "🎵", "마음 음악", "bg-beige"],
            ] as const
          ).map(([key, icon, label, tone]) => (
            <button
              key={key}
              type="button"
              onClick={() => go(key)}
              className={`${tone} flex min-h-28 flex-col items-center justify-center gap-2 rounded-[24px] text-lg font-bold shadow-[0_2px_14px_rgba(77,85,75,0.06)] transition active:scale-[0.98]`}
            >
              <span className="text-4xl" aria-hidden>
                {icon}
              </span>
              {label}
            </button>
          ))}
        </div>
      </section>

      <SafetyStrip onOpen={() => go("help")} />
      <Disclaimer />
    </>
  );
}

function Disclaimer() {
  return (
    <p className="px-1 text-center text-sm leading-relaxed text-mute">
      이 앱은 마음 상태를 진단하거나 치료하지 않고, 전문 상담을 대신하지 않아요.
      <br />
      기록하지 않아도, 앱을 닫아도 아무 문제 없어요.
    </p>
  );
}

// ───────── 아무것도 못 하는 날 모드 (홈 대신 보이는 화면) ─────────

export function RestHome({ onOpenMind }: { onOpenMind: (page: MindPage) => void }) {
  const [i, setI] = useState(0);
  const action = REST_ACTIONS[i % REST_ACTIONS.length];

  return (
    <>
      <section className={`${bigCard} bg-gradient-to-b from-sky to-cream text-center`}>
        <p className="text-4xl" aria-hidden>
          ☁️
        </p>
        <h1 className="mt-3 text-[26px] font-bold leading-snug">
          오늘은 쉬어도
          <br />
          괜찮은 날이에요.
        </h1>
        <p className="mt-2 text-lg text-mute">아무것도 하지 않아도 괜찮아요.</p>
      </section>

      {/* 한 번에 하나의 행동만 */}
      <section aria-labelledby="rest-action" className={`${bigCard} bg-white text-center`}>
        <p className="text-sm font-semibold text-mute">해 보고 싶으면, 이것 하나만</p>
        <p className="mt-4 text-6xl" aria-hidden>
          {action.icon}
        </p>
        <h2 id="rest-action" className="mt-4 text-2xl font-bold">
          {action.text}
        </h2>
        <p className="mt-2 text-lg text-mute">{action.sub}</p>
        <p className="mt-4 rounded-2xl bg-cream px-4 py-3">해도 되고, 안 해도 괜찮아요.</p>
        <button
          type="button"
          onClick={() => setI((n) => n + 1)}
          className={`${softButton} mt-4 w-full bg-sky text-ink`}
        >
          다른 것 보기
        </button>
      </section>

      <div className="grid grid-cols-3 gap-2">
        {(
          [
            ["breath", "🌬️", "숨 고르기"],
            ["music", "🎵", "마음 음악"],
            ["help", "🤝", "도움 요청"],
          ] as const
        ).map(([key, icon, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => onOpenMind(key)}
            className="flex min-h-24 flex-col items-center justify-center gap-1 rounded-[24px] bg-white font-semibold shadow-[0_2px_14px_rgba(77,85,75,0.06)] transition active:scale-[0.98]"
          >
            <span className="text-3xl" aria-hidden>
              {icon}
            </span>
            {label}
          </button>
        ))}
      </div>

      <SafetyStrip onOpen={() => onOpenMind("help")} />

      <button
        type="button"
        onClick={() => setRestMode(false)}
        className="min-h-12 text-center text-mute underline underline-offset-4"
      >
        평소 화면으로 돌아가기
      </button>
      <Disclaimer />
    </>
  );
}

// ───────── ① 숨 고르기 ─────────

const BREATH = [
  { label: "천천히 들이쉬어요", sec: 4, scale: 1 },
  { label: "천천히 내쉬어요", sec: 6, scale: 0.55 },
];

function BreathGuide({ onBack }: { onBack: () => void }) {
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState({ phase: 0, left: BREATH[0].sec });

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setTick(({ phase, left }) => {
        if (left > 1) return { phase, left: left - 1 };
        const next = (phase + 1) % BREATH.length;
        return { phase: next, left: BREATH[next].sec };
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [running]);

  const { phase, left } = tick;
  const current = BREATH[phase];
  const start = () => {
    setTick({ phase: 0, left: BREATH[0].sec });
    setRunning(true);
  };

  return (
    <>
      <TopBar onBack={onBack} />
      <section className={`${bigCard} bg-sky text-center`}>
        <h1 className="text-2xl font-bold">🌬️ 숨 고르기</h1>
        <p className="mt-2 text-mute">편한 자세로, 무리하지 않게. 언제든 멈춰도 돼요.</p>

        <div className="relative mx-auto mt-8 grid size-60 place-items-center">
          <div
            aria-hidden
            className="absolute size-60 rounded-full bg-white/70"
            style={{
              transform: `scale(${running ? current.scale : 0.7})`,
              transition: `transform ${running ? current.sec : 0.6}s ease-in-out`,
            }}
          />
          <div className="relative" aria-live="polite">
            <p className="text-xl font-bold">{running ? current.label : "준비되면 시작해요"}</p>
            {running && <p className="mt-1 text-3xl font-bold tabular-nums">{left}</p>}
          </div>
        </div>

        <button
          type="button"
          onClick={running ? () => setRunning(false) : start}
          className={`${softButton} mt-8 min-h-16 w-full text-lg ${running ? "bg-white text-ink" : "bg-ink text-white"}`}
        >
          {running ? "멈추기" : "시작하기"}
        </button>
      </section>
      <p className="px-1 text-center text-mute">숨이 불편하면 바로 멈추고 평소대로 숨 쉬어요.</p>
    </>
  );
}

// ───────── ② 오감 안정하기 ─────────

const SENSES = [
  { n: 5, icon: "👀", text: "주변에 보이는 것 5개를 천천히 찾아봐요." },
  { n: 4, icon: "✋", text: "만져지는 것 4개를 느껴 봐요." },
  { n: 3, icon: "👂", text: "들리는 소리 3개를 찾아봐요." },
  { n: 2, icon: "👃", text: "냄새 2개를 느껴 봐요. 잘 안 느껴져도 괜찮아요." },
];
const SELF_WORDS = ["지금도 잘 버티고 있어", "천천히 해도 괜찮아", "오늘은 쉬어도 돼", "여기 있어 줘서 고마워"];

function SensesGuide({ onBack, onHelp }: { onBack: () => void; onHelp: () => void }) {
  const [step, setStep] = useState(0);
  const [taps, setTaps] = useState(0);
  const [word, setWord] = useState("");
  const [done, setDone] = useState(false);

  const next = () => {
    setStep((s) => s + 1);
    setTaps(0);
  };

  if (done) {
    return (
      <>
        <TopBar onBack={onBack} />
        <section className={`${bigCard} bg-leaf text-center`}>
          <p className="text-5xl" aria-hidden>
            🌿
          </p>
          <h1 className="mt-4 text-2xl font-bold">함께해 줘서 고마워요.</h1>
          {word && <p className="mt-4 rounded-2xl bg-white/80 px-4 py-3 text-lg">“{word}”</p>}
          <p className="mt-4 text-mute">언제든 다시 와도 괜찮아요.</p>
          <button type="button" onClick={onBack} className={`${softButton} mt-6 w-full bg-white text-ink`}>
            마음 돌봄으로 돌아가기
          </button>
        </section>
      </>
    );
  }

  const s = SENSES[step];
  return (
    <>
      <TopBar onBack={onBack} label="그만할래요" />
      <p className="px-1 text-sm font-semibold text-mute">
        {step + 1} / {SENSES.length + 1}
      </p>
      {s ? (
        <section className={`${bigCard} bg-leaf text-center`}>
          <p className="text-6xl" aria-hidden>
            {s.icon}
          </p>
          <h1 className="mt-4 text-2xl font-bold leading-snug">{s.text}</h1>
          <p className="mt-2 text-mute">찾을 때마다 동그라미를 눌러도 되고, 안 눌러도 돼요.</p>
          <div className="mt-5 flex justify-center gap-3">
            {Array.from({ length: s.n }, (_, k) => (
              <button
                key={k}
                type="button"
                onClick={() => setTaps(k + 1)}
                aria-label={`${k + 1}개`}
                className={`size-11 rounded-full transition ${k < taps ? "bg-ink" : "bg-white/80"}`}
              />
            ))}
          </div>
          <button type="button" onClick={next} className={`${softButton} mt-6 min-h-16 w-full bg-ink text-lg text-white`}>
            다음
          </button>
        </section>
      ) : (
        <section className={`${bigCard} bg-pink text-center`}>
          <p className="text-6xl" aria-hidden>
            💬
          </p>
          <h1 className="mt-4 text-2xl font-bold">나에게 해주고 싶은 말 한마디</h1>
          <p className="mt-2 text-mute">하나 고르거나, 그냥 넘어가도 돼요.</p>
          <div className="mt-4 flex flex-col gap-2">
            {SELF_WORDS.map((w) => (
              <button
                key={w}
                type="button"
                aria-pressed={word === w}
                onClick={() => setWord(word === w ? "" : w)}
                className={`min-h-14 rounded-2xl px-4 text-lg ${word === w ? "bg-ink text-white" : "bg-white/85"}`}
              >
                {w}
              </button>
            ))}
          </div>
          <input
            value={SELF_WORDS.includes(word) ? "" : word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="직접 적어도 돼요 (안 적어도 괜찮아요)"
            aria-label="나에게 해주고 싶은 말"
            className="mt-3 w-full rounded-2xl bg-white/85 px-4 py-3 text-lg placeholder:text-mute focus:outline-none focus:ring-4 focus:ring-ink/10"
          />
          {soundsUnsafe(word) && (
            <div className="mt-3 text-left">
              <SafetyNotice onOpenHelp={onHelp} />
            </div>
          )}
          <button
            type="button"
            onClick={() => setDone(true)}
            className={`${softButton} mt-5 min-h-16 w-full bg-ink text-lg text-white`}
          >
            마치기
          </button>
        </section>
      )}
    </>
  );
}

// ───────── ③ 위로 문장 ─────────

function ComfortSentences({ data, onBack }: { data: StoreData; onBack: () => void }) {
  const [i, setI] = useState(0);
  const sentence = COMFORT_SENTENCES[i % COMFORT_SENTENCES.length];
  const saved = data.savedComforts.includes(sentence);

  const pickAnother = () => {
    // 지금 문장과 다른 문장을 무작위로 고릅니다.
    const n = COMFORT_SENTENCES.length;
    const jump = 1 + Math.floor(Math.random() * (n - 1));
    setI((v) => (v + jump) % n);
  };

  const toggleSave = (text: string) =>
    updateStore((d) => ({
      ...d,
      savedComforts: d.savedComforts.includes(text)
        ? d.savedComforts.filter((t) => t !== text)
        : [text, ...d.savedComforts],
    }));

  return (
    <>
      <TopBar onBack={onBack} />
      <section className={`${bigCard} bg-pink text-center`}>
        <p className="text-4xl" aria-hidden>
          💌
        </p>
        <p className="mt-5 min-h-24 text-[22px] font-bold leading-relaxed">{sentence}</p>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <button type="button" onClick={pickAnother} className={`${softButton} min-h-14 bg-white text-ink`}>
            다른 문장
          </button>
          <button
            type="button"
            aria-pressed={saved}
            onClick={() => toggleSave(sentence)}
            className={`${softButton} min-h-14 ${saved ? "bg-ink text-white" : "bg-white text-ink"}`}
          >
            {saved ? "♥ 저장됨" : "♡ 저장하기"}
          </button>
        </div>
      </section>

      {data.savedComforts.length > 0 && (
        <section aria-labelledby="saved-comforts" className={`${bigCard} bg-white`}>
          <h2 id="saved-comforts" className="text-xl font-bold">
            내가 저장한 문장
          </h2>
          <ul className="mt-4 flex flex-col gap-2">
            {data.savedComforts.map((t) => (
              <li key={t} className="flex items-start gap-2 rounded-2xl bg-cream py-3 pl-4 pr-1">
                <p className="flex-1 text-lg">{t}</p>
                <button
                  type="button"
                  onClick={() => toggleSave(t)}
                  aria-label="저장 취소"
                  className="grid size-11 shrink-0 place-items-center rounded-xl text-xl text-mute hover:bg-ink/5"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

// ───────── ④ 마음 음악 (브라우저가 직접 만드는 자연의 소리) ─────────

type SoundKey = "rain" | "waves" | "wind" | "calm";
const SOUNDS: { key: SoundKey; icon: string; label: string }[] = [
  { key: "rain", icon: "🌧️", label: "빗소리" },
  { key: "waves", icon: "🌊", label: "파도 소리" },
  { key: "wind", icon: "🍃", label: "바람 소리" },
  { key: "calm", icon: "🎐", label: "잔잔한 음" },
];

function noiseBuffer(ctx: AudioContext) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  return buf;
}

function buildSound(ctx: AudioContext, key: SoundKey, out: AudioNode): () => void {
  const stops: (() => void)[] = [];
  const lfo = (freq: number, depth: number, target: AudioParam) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = freq;
    g.gain.value = depth;
    o.connect(g).connect(target);
    o.start();
    stops.push(() => o.stop());
  };

  if (key === "calm") {
    const pad = ctx.createGain();
    pad.gain.value = 0.06;
    pad.connect(out);
    for (const f of [196, 246.94, 293.66, 392]) {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      o.connect(pad);
      o.start();
      stops.push(() => o.stop());
    }
    lfo(0.1, 0.03, pad.gain);
  } else {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx);
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    if (key === "rain") {
      filter.type = "bandpass";
      filter.frequency.value = 2500;
      filter.Q.value = 0.4;
      gain.gain.value = 0.35;
    } else if (key === "waves") {
      filter.type = "lowpass";
      filter.frequency.value = 500;
      gain.gain.value = 0.35;
      lfo(0.08, 0.3, gain.gain);
    } else {
      filter.type = "bandpass";
      filter.frequency.value = 500;
      filter.Q.value = 0.7;
      gain.gain.value = 0.3;
      lfo(0.05, 250, filter.frequency);
    }
    src.connect(filter).connect(gain).connect(out);
    src.start();
    stops.push(() => src.stop());
  }
  return () => stops.forEach((s) => s());
}

function MindMusic({ onBack }: { onBack: () => void }) {
  const [playing, setPlaying] = useState<SoundKey | null>(null);
  const [volume, setVolume] = useState(0.6);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  const stop = () => {
    stopRef.current?.();
    stopRef.current = null;
    setPlaying(null);
  };

  const play = (key: SoundKey) => {
    if (playing === key) return stop();
    stopRef.current?.();
    if (!ctxRef.current) {
      const ctx = new AudioContext();
      const master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
      ctxRef.current = ctx;
      masterRef.current = master;
    }
    ctxRef.current.resume();
    stopRef.current = buildSound(ctxRef.current, key, masterRef.current!);
    setPlaying(key);
  };

  // 화면을 떠나면 소리를 끕니다.
  useEffect(
    () => () => {
      stopRef.current?.();
      ctxRef.current?.close();
    },
    [],
  );

  return (
    <>
      <TopBar onBack={onBack} />
      <section className={`${bigCard} bg-beige`}>
        <h1 className="text-2xl font-bold">🎵 마음 음악</h1>
        <p className="mt-2 text-mute">듣고 싶은 소리를 눌러요. 한 번 더 누르면 멈춰요.</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {SOUNDS.map((s) => {
            const on = playing === s.key;
            return (
              <button
                key={s.key}
                type="button"
                aria-pressed={on}
                onClick={() => play(s.key)}
                className={`flex min-h-28 flex-col items-center justify-center gap-2 rounded-[24px] text-lg font-bold transition ${
                  on ? "bg-ink text-white" : "bg-white/85"
                }`}
              >
                <span className="text-4xl" aria-hidden>
                  {s.icon}
                </span>
                {on ? "듣는 중 · 멈추기" : s.label}
              </button>
            );
          })}
        </div>
        <label className="mt-6 block">
          <span className="font-semibold">소리 크기</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => {
              const v = Number(e.target.value);
              setVolume(v);
              if (masterRef.current) masterRef.current.gain.value = v;
            }}
            className="mt-2 w-full accent-ink"
          />
        </label>
      </section>
      <p className="px-1 text-center text-mute">좋아하는 음악 앱을 열어 들어도 좋아요.</p>
    </>
  );
}

// ───────── 도움 요청 ─────────

function CopyButton({ text, children }: { text: string; children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard
          ?.writeText(text)
          .then(() => setCopied(true))
          .catch(() => setCopied(false));
      }}
      className={`${softButton} flex-1 ${copied ? "bg-ink text-white" : "bg-white text-ink"}`}
    >
      {copied ? "복사했어요 ✓" : children}
    </button>
  );
}

function HelpRequest({ onBack }: { onBack: () => void }) {
  return (
    <>
      <TopBar onBack={onBack} />
      <section className={`${bigCard} bg-pink`}>
        <h1 className="text-2xl font-bold">🤝 도움 요청하기</h1>
        <p className="mt-2 text-lg">혼자 감당하기 힘들 때, 믿을 수 있는 사람에게 이 말을 보내 봐요.</p>
        <ul className="mt-4 flex flex-col gap-3">
          {HELP_MESSAGES.map((m) => (
            <li key={m} className="rounded-2xl bg-white/90 p-4">
              <p className="text-lg leading-relaxed">{m}</p>
              <div className="mt-3 flex gap-2">
                <CopyButton text={m}>📋 복사하기</CopyButton>
                <a
                  href={`sms:?&body=${encodeURIComponent(m)}`}
                  className={`${softButton} grid flex-1 place-items-center bg-sky text-ink`}
                >
                  💬 문자로 보내기
                </a>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-mute">문자로 보내기를 누르면 문자 앱이 열려요. 받는 사람은 직접 골라요.</p>
      </section>

      <ContactList />
    </>
  );
}

function ContactList() {
  return (
    <>
      <section aria-labelledby="contacts" className={`${bigCard} bg-white`}>
        <h2 id="contacts" className="text-xl font-bold">
          📞 전화로 도움받기
        </h2>
        <ul className="mt-4 flex flex-col gap-2">
          {CONTACTS.map((c) => (
            <li key={c.number}>
              <a
                href={`tel:${c.tel}`}
                className="flex min-h-16 items-center gap-3 rounded-2xl bg-cream px-4 py-3 transition active:scale-[0.99]"
              >
                <span className="min-w-24 text-2xl font-bold tabular-nums">{c.number}</span>
                <span className="flex-1">
                  <span className="block font-semibold">{c.name}</span>
                  <span className="block text-sm text-mute">{c.desc}</span>
                </span>
                <span aria-hidden className="text-xl">
                  📞
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-mute">컴퓨터에서는 전화가 바로 걸리지 않을 수 있어요. 휴대폰으로 번호를 눌러 주세요.</p>
      </section>

      <section aria-labelledby="madeulan" className={`${bigCard} bg-sky`}>
        <h2 id="madeulan" className="text-xl font-bold">
          💬 글로 도움받기 · 마들랜
        </h2>
        <p className="mt-2 leading-relaxed">
          말하기 어려울 땐 글로 상담할 수 있어요. 자살예방 SNS 상담 <b>마들랜</b>(마음을 들어주는 랜선친구)은 24시간
          운영돼요.
        </p>
        <ul className="mt-3 flex flex-col gap-1 leading-relaxed">
          <li>• 카카오톡에서 채널 <b>‘마들랜’</b>을 찾아 채팅</li>
          <li>
            • 문자로 <b>109</b>에 메시지 보내기
          </li>
          <li>• 마들랜 앱 설치</li>
        </ul>
        <a href="sms:109" className={`${softButton} mt-4 grid w-full place-items-center bg-white text-ink`}>
          ✉️ 109로 문자 보내기
        </a>
      </section>

      <section aria-labelledby="official" className={`${bigCard} bg-white`}>
        <h2 id="official" className="text-xl font-bold">
          공식 안내 페이지
        </h2>
        <div className="mt-3 flex flex-col gap-2">
          {OFFICIAL_LINKS.map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-14 items-center justify-between gap-2 rounded-2xl bg-cream px-4 py-3 font-semibold"
            >
              {l.label}
              <span aria-hidden>↗</span>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}

// ───────── 위험할 때 ─────────

function SafetyPage({ onBack, onHelp }: { onBack: () => void; onHelp: () => void }) {
  return (
    <>
      <TopBar onBack={onBack} />
      <section className={`${bigCard} bg-white ring-2 ring-pink`}>
        <h1 className="text-2xl font-bold leading-snug">
          말해 줘서 고마워요.
          <br />
          지금은 혼자 있지 않는 게 가장 중요해요.
        </h1>
        <ol className="mt-4 flex flex-col gap-3 text-lg leading-relaxed">
          <li>
            <b>1.</b> 믿을 수 있는 사람(가족, 친구, 이웃)에게 지금 바로 알려 주세요.
          </li>
          <li>
            <b>2.</b> 자살예방상담전화 <b>109</b>에 전화해 주세요. 24시간 연결돼요.
          </li>
          <li>
            <b>3.</b> 지금 당장 위험하다면 <b>112</b> 또는 <b>119</b>에 연락해 주세요.
          </li>
        </ol>
        <div className="mt-5 flex flex-col gap-2">
          <a href="tel:109" className={`${softButton} grid min-h-16 place-items-center bg-ink text-lg text-white`}>
            📞 109에 전화하기
          </a>
          <div className="grid grid-cols-2 gap-2">
            <a href="tel:112" className={`${softButton} grid min-h-14 place-items-center bg-cream text-ink`}>
              🚓 112
            </a>
            <a href="tel:119" className={`${softButton} grid min-h-14 place-items-center bg-cream text-ink`}>
              🚑 119
            </a>
          </div>
          <button type="button" onClick={onHelp} className={`${softButton} min-h-14 bg-pink text-ink`}>
            🤝 믿을 수 있는 사람에게 보낼 말 보기
          </button>
        </div>
      </section>
      <p className="px-1 text-center text-sm leading-relaxed text-mute">
        이 앱은 위험한 상황을 알아차리거나 대신 연락해 줄 수 없어요. 꼭 사람에게 직접 알려 주세요.
      </p>
    </>
  );
}
