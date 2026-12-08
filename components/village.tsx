"use client";

// 🧺 나의 마을: 정원에서 열매를 따고, 열매로 캐릭터 · 집 · 정원을 꾸미는 화면

import { useState } from "react";
import { BackButton, Card, CardTitle, ScreenTitle, softButton } from "@/components/ui";
import type { Fruit, StoreData, Village } from "@/lib/day-store";
import {
  DEFAULT_HOUSE,
  DEFAULT_OUTFIT,
  FRUITS,
  SHOP,
  basket,
  buy,
  fruitIcon,
  harvest,
  harvestAll,
  isUsing,
  itemById,
  readyFruits,
  toggleUse,
  total,
  type ShopItem,
  type Slot,
} from "@/lib/village";

// 장식마다 자기 자리가 있어서 서로 겹치지 않아요. [x, y, 크기]
const DECO_SPOT: Record<string, [number, number, number]> = {
  "deco-rainbow": [70, 46, 60],
  "deco-butterfly": [160, 58, 22],
  "deco-bee": [192, 82, 18],
  "deco-tree": [58, 128, 54],
  "deco-sunflower": [20, 176, 30],
  "deco-nest": [296, 128, 22],
  "deco-rabbit": [150, 178, 26],
  "deco-tulip": [192, 184, 26],
  "deco-fountain": [238, 180, 30],
  "deco-cat": [292, 182, 26],
};

// 마을 그림: 하늘, 언덕, 집, 내 캐릭터, 장식
export function VillageScene({ v }: { v: Village }) {
  const outfit = itemById(v.outfit)?.color ?? DEFAULT_OUTFIT;
  const house = itemById(v.house)?.icon ?? DEFAULT_HOUSE;
  const hat = itemById(v.hat)?.icon;
  const hold = itemById(v.item)?.icon;

  return (
    <svg viewBox="0 0 320 200" className="block h-auto w-full" role="img" aria-label="나의 마을 그림">
      <defs>
        <linearGradient id="village-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfeff8" />
          <stop offset="1" stopColor="#fff9ee" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#village-sky)" />
      <circle cx="282" cy="36" r="16" fill="#fbe6a6" />
      <ellipse cx="70" cy="160" rx="140" ry="40" fill="#d6e6c6" />
      <ellipse cx="260" cy="162" rx="130" ry="38" fill="#cfe1bd" />
      <rect y="160" width="320" height="40" fill="#c9d8bc" />

      {/* 하늘과 뒤쪽 장식 먼저 */}
      {v.decos
        .filter((id) => ["deco-rainbow", "deco-tree"].includes(id))
        .map((id) => (
          <Emoji key={id} id={id} />
        ))}

      {/* 집 */}
      <text x="238" y="112" fontSize="76" textAnchor="middle" dominantBaseline="central">
        {house}
      </text>

      {/* 내 캐릭터: 동글동글한 새싹 친구 */}
      <g>
        <ellipse cx="112" cy="176" rx="26" ry="5" fill="#4d554b" opacity="0.12" />
        <rect x="93" y="128" width="38" height="44" rx="16" fill={outfit} />
        <circle cx="112" cy="106" r="24" fill="#fde7d3" />
        {!hat && (
          <path d="M112 82 C108 72 100 70 96 72 C100 78 106 80 112 82 C118 80 124 78 128 72 C124 70 116 72 112 82" fill="#8fbf7a" />
        )}
        <circle cx="104" cy="105" r="2.8" fill="#4d554b" />
        <circle cx="120" cy="105" r="2.8" fill="#4d554b" />
        <ellipse cx="98" cy="113" rx="4" ry="2.5" fill="#f4b8c5" />
        <ellipse cx="126" cy="113" rx="4" ry="2.5" fill="#f4b8c5" />
        <path d="M107 114 Q112 119 117 114" stroke="#4d554b" strokeWidth="2" fill="none" strokeLinecap="round" />
        {hat && (
          <text x="112" y="80" fontSize="30" textAnchor="middle" dominantBaseline="central">
            {hat}
          </text>
        )}
        {hold && (
          <text x="140" y="150" fontSize="24" textAnchor="middle" dominantBaseline="central">
            {hold}
          </text>
        )}
      </g>

      {v.decos
        .filter((id) => !["deco-rainbow", "deco-tree"].includes(id))
        .map((id) => (
          <Emoji key={id} id={id} />
        ))}
    </svg>
  );
}

function Emoji({ id }: { id: string }) {
  const item = itemById(id);
  const spot = DECO_SPOT[id];
  if (!item || !spot) return null;
  return (
    <text x={spot[0]} y={spot[1]} fontSize={spot[2]} textAnchor="middle" dominantBaseline="central">
      {item.icon}
    </text>
  );
}

function BasketRow({ counts }: { counts: Record<Fruit, number> }) {
  return (
    <div className="flex flex-wrap gap-2">
      {FRUITS.map((f) => (
        <span key={f.key} className="rounded-full bg-white px-3 py-1 text-base font-semibold tabular-nums">
          <span aria-hidden>{f.icon}</span> <span className="sr-only">{f.name}</span>
          {counts[f.key]}
        </span>
      ))}
    </div>
  );
}

// ───────── 화면 ─────────

const TABS: { key: string; label: string; slots: { slot: Slot; title: string }[] }[] = [
  {
    key: "me",
    label: "🙂 캐릭터",
    slots: [
      { slot: "hat", title: "머리에 쓰기" },
      { slot: "outfit", title: "옷 색" },
      { slot: "item", title: "손에 들기" },
    ],
  },
  { key: "house", label: "🏡 집", slots: [{ slot: "house", title: "집 바꾸기" }] },
  { key: "garden", label: "🌻 정원", slots: [{ slot: "deco", title: "정원 장식 (여러 개 놓을 수 있어요)" }] },
];

export function VillageScreen({ data, onBack }: { data: StoreData; onBack: () => void }) {
  const v = data.village;
  const ready = readyFruits(data);
  const inBasket = basket(v);
  const [tab, setTab] = useState("me");
  const [news, setNews] = useState<{ text: string; icon: string; n: number } | null>(null);

  const pick = (fruit: Fruit) => {
    harvest(fruit);
    const f = FRUITS.find((x) => x.key === fruit)!;
    setNews((old) => ({ text: `${f.name} 1개를 땄어요!`, icon: f.icon, n: (old?.n ?? 0) + 1 }));
  };

  const pickAll = () => {
    const n = total(ready);
    harvestAll();
    setNews((old) => ({ text: `열매 ${n}개를 모두 땄어요!`, icon: "🧺", n: (old?.n ?? 0) + 1 }));
  };

  const onBuy = (item: ShopItem) => {
    if (buy(item.id)) {
      setNews((old) => ({ text: `${item.name}, 이제 내 거예요!`, icon: item.icon, n: (old?.n ?? 0) + 1 }));
    }
  };

  const current = TABS.find((t) => t.key === tab)!;

  return (
    <>
      <BackButton onClick={onBack} />
      <ScreenTitle title="🧺 나의 마을" sub="정원에서 딴 열매로 나와 집, 정원을 꾸며요." />

      <section
        aria-label="나의 마을"
        className="overflow-hidden rounded-[28px] bg-cream shadow-[0_2px_14px_rgba(77,85,75,0.06)]"
      >
        <VillageScene v={v} />
        <div className="bg-white/60 px-5 py-4">
          <p className="mb-2 text-sm font-semibold text-mute">내 바구니</p>
          <BasketRow counts={inBasket} />
        </div>
      </section>

      {news && (
        <div role="status" key={news.n} className="flex items-center gap-3 rounded-2xl bg-leaf px-4 py-3">
          <span className="text-3xl motion-safe:animate-bounce" aria-hidden>
            {news.icon}
          </span>
          <p className="flex-1 font-semibold">{news.text}</p>
          <button
            type="button"
            onClick={() => setNews(null)}
            aria-label="알림 닫기"
            className="grid size-9 shrink-0 place-items-center rounded-xl text-mute hover:bg-ink/5"
          >
            ×
          </button>
        </div>
      )}

      {/* 열매 따기 */}
      <Card tone="leaf" labelledBy="harvest-title">
        <CardTitle id="harvest-title">
          <span aria-hidden>🌳 </span>열매 따기
        </CardTitle>
        <p className="mt-2 text-mute">물방울 1개마다 열매가 1개 열려요. 열매를 눌러 따 보세요.</p>

        <ul className="mt-4 flex flex-col gap-3">
          {FRUITS.map((f) => {
            const n = ready[f.key];
            return (
              <li key={f.key} className="rounded-2xl bg-white/80 p-3">
                <p className="text-sm text-mute">
                  {f.from} 기록 → {f.icon} {f.name}
                </p>
                {n > 0 ? (
                  <div className="mt-2 flex flex-wrap items-center gap-1">
                    {Array.from({ length: Math.min(n, 8) }, (_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => pick(f.key)}
                        aria-label={`${f.name} 따기`}
                        className="grid size-12 place-items-center rounded-2xl bg-cream text-3xl transition hover:scale-110 active:scale-90"
                      >
                        {f.icon}
                      </button>
                    ))}
                    {n > 8 && <span className="px-2 font-semibold text-mute">+{n - 8}</span>}
                  </div>
                ) : (
                  <p className="mt-1 text-mute">지금은 딸 열매가 없어요. 기록하면 다시 열려요.</p>
                )}
              </li>
            );
          })}
        </ul>

        {total(ready) > 1 && (
          <button type="button" onClick={pickAll} className={`${softButton} mt-4 w-full bg-ink text-white`}>
            🧺 {total(ready)}개 모두 따기
          </button>
        )}
      </Card>

      {/* 꾸미기 */}
      <Card tone="white" labelledBy="shop-title">
        <CardTitle id="shop-title">
          <span aria-hidden>🎨 </span>꾸미기
        </CardTitle>
        <p className="mt-2 text-mute">열매로 바꾼 물건은 계속 내 것이에요. 언제든 입고 벗을 수 있어요.</p>

        <div className="mt-4 grid grid-cols-3 gap-2" role="tablist" aria-label="꾸밀 곳">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`min-h-12 whitespace-nowrap rounded-2xl text-base font-semibold transition ${
                tab === t.key ? "bg-sage" : "bg-ivory text-mute"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {current.slots.map((s) => (
          <div key={s.slot} className="mt-5">
            <h3 className="font-semibold">{s.title}</h3>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {SHOP.filter((i) => i.slot === s.slot).map((item) => (
                <ShopCard
                  key={item.id}
                  item={item}
                  owned={v.owned.includes(item.id)}
                  using={isUsing(v, item)}
                  have={inBasket[item.price.fruit]}
                  onBuy={() => onBuy(item)}
                />
              ))}
            </div>
            {(s.slot === "outfit" || s.slot === "house") && (
              <p className="mt-2 text-sm text-mute">
                {s.slot === "outfit" ? "벗으면 기본 연두 옷으로 돌아가요." : "다른 집에서 나오면 기본 집 🏠으로 돌아가요."}
              </p>
            )}
          </div>
        ))}
      </Card>
    </>
  );
}

const USE_WORDS: Record<Slot, { on: string; off: string }> = {
  hat: { on: "✓ 쓰는 중", off: "쓰기" },
  outfit: { on: "✓ 입는 중", off: "입기" },
  item: { on: "✓ 드는 중", off: "들기" },
  house: { on: "✓ 사는 중", off: "이사하기" },
  deco: { on: "✓ 놓여 있음", off: "놓기" },
};

function ShopCard({
  item,
  owned,
  using,
  have,
  onBuy,
}: {
  item: ShopItem;
  owned: boolean;
  using: boolean;
  have: number;
  onBuy: () => void;
}) {
  const enough = have >= item.price.n;
  const words = USE_WORDS[item.slot];

  return (
    <div
      className={`flex flex-col items-center gap-1 rounded-2xl p-2 pt-3 text-center ${
        using ? "bg-leaf ring-2 ring-ink/20" : "bg-ivory"
      }`}
    >
      {item.color ? (
        <span className="size-10 rounded-full ring-2 ring-white" style={{ background: item.color }} aria-hidden />
      ) : (
        <span className="text-4xl leading-none" aria-hidden>
          {item.icon}
        </span>
      )}
      <span className="text-sm font-semibold">{item.name}</span>

      {owned ? (
        <button
          type="button"
          onClick={() => toggleUse(item.id)}
          aria-pressed={using}
          aria-label={`${item.name} ${using ? "빼기" : words.off}`}
          className={`min-h-10 w-full whitespace-nowrap rounded-xl text-sm font-semibold ${
            using ? "bg-white/80" : "bg-white text-ink"
          }`}
        >
          {using ? words.on : words.off}
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={onBuy}
            disabled={!enough}
            aria-label={`${item.name}, ${fruitIcon(item.price.fruit)} ${item.price.n}개로 바꾸기`}
            className="min-h-10 w-full whitespace-nowrap rounded-xl bg-ink text-sm font-semibold text-white disabled:bg-white disabled:text-mute"
          >
            {fruitIcon(item.price.fruit)} {item.price.n}
          </button>
          {!enough && (
            <span className="text-xs text-mute">{item.price.n - have}개 더 모으면 돼요</span>
          )}
        </>
      )}
    </div>
  );
}
