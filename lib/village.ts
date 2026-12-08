// 🧺 나의 마을: 정원에서 열매를 따고, 그 열매로 캐릭터 · 집 · 정원을 꾸미는 규칙입니다.
// 정원 물방울 1개 = 열매 1개. 영역마다 열리는 열매가 다릅니다.

import { emptyVillage, updateStore, type AreaKey, type Fruit, type StoreData, type Village } from "@/lib/day-store";
import { gardenTotals } from "@/lib/garden";

export const FRUITS: { key: Fruit; area: AreaKey; icon: string; name: string; from: string }[] = [
  { key: "berry", area: "parenting", icon: "🍓", name: "딸기", from: "👶 육아" },
  { key: "apple", area: "study", icon: "🍎", name: "사과", from: "📚 공부" },
  { key: "orange", area: "exercise", icon: "🍊", name: "귤", from: "🧘 운동" },
  { key: "blossom", area: "self", icon: "🌸", name: "꽃송이", from: "🌷 나 자신" },
];

export const fruitIcon = (f: Fruit) => FRUITS.find((x) => x.key === f)!.icon;

export type Slot = "hat" | "outfit" | "item" | "house" | "deco";

export type ShopItem = {
  id: string;
  slot: Slot;
  icon: string; // 화면에 보이는 그림 (옷은 색)
  name: string;
  price: { fruit: Fruit; n: number };
  color?: string; // 옷 색
};

// 처음부터 가지고 있는 것: 연두 옷, 기본 집
export const DEFAULT_OUTFIT = "#b9d7a1";
export const DEFAULT_HOUSE = "🏠";

export const SHOP: ShopItem[] = [
  // 🎩 모자
  { id: "hat-pin", slot: "hat", icon: "🌼", name: "꽃핀", price: { fruit: "blossom", n: 1 } },
  { id: "hat-ribbon", slot: "hat", icon: "🎀", name: "리본", price: { fruit: "berry", n: 2 } },
  { id: "hat-straw", slot: "hat", icon: "👒", name: "밀짚모자", price: { fruit: "orange", n: 2 } },
  { id: "hat-cap", slot: "hat", icon: "🧢", name: "모자", price: { fruit: "apple", n: 2 } },
  { id: "hat-grad", slot: "hat", icon: "🎓", name: "학사모", price: { fruit: "apple", n: 8 } },
  { id: "hat-crown", slot: "hat", icon: "👑", name: "왕관", price: { fruit: "blossom", n: 10 } },
  // 👕 옷 색
  { id: "outfit-sky", slot: "outfit", icon: "🩵", name: "하늘색 옷", color: "#a9d2ec", price: { fruit: "apple", n: 1 } },
  { id: "outfit-pink", slot: "outfit", icon: "🩷", name: "분홍 옷", color: "#f4b8c5", price: { fruit: "berry", n: 1 } },
  { id: "outfit-yellow", slot: "outfit", icon: "💛", name: "노랑 옷", color: "#f6d77f", price: { fruit: "orange", n: 1 } },
  { id: "outfit-purple", slot: "outfit", icon: "💜", name: "보라 옷", color: "#c9b5e8", price: { fruit: "blossom", n: 3 } },
  // 🎈 손에 든 것
  { id: "item-balloon", slot: "item", icon: "🎈", name: "풍선", price: { fruit: "berry", n: 3 } },
  { id: "item-basket", slot: "item", icon: "🧺", name: "바구니", price: { fruit: "orange", n: 3 } },
  { id: "item-book", slot: "item", icon: "📚", name: "책", price: { fruit: "apple", n: 3 } },
  { id: "item-bouquet", slot: "item", icon: "💐", name: "꽃다발", price: { fruit: "blossom", n: 3 } },
  { id: "item-teddy", slot: "item", icon: "🧸", name: "곰 인형", price: { fruit: "berry", n: 6 } },
  // 🏡 집
  { id: "house-hut", slot: "house", icon: "🛖", name: "오두막", price: { fruit: "orange", n: 4 } },
  { id: "house-garden", slot: "house", icon: "🏡", name: "정원 있는 집", price: { fruit: "apple", n: 6 } },
  { id: "house-mushroom", slot: "house", icon: "🍄", name: "버섯 집", price: { fruit: "berry", n: 6 } },
  { id: "house-castle", slot: "house", icon: "🏰", name: "작은 성", price: { fruit: "blossom", n: 15 } },
  // 🌻 정원 장식 (여러 개 놓을 수 있어요)
  { id: "deco-sunflower", slot: "deco", icon: "🌻", name: "해바라기", price: { fruit: "orange", n: 1 } },
  { id: "deco-butterfly", slot: "deco", icon: "🦋", name: "나비", price: { fruit: "blossom", n: 1 } },
  { id: "deco-bee", slot: "deco", icon: "🐝", name: "꿀벌", price: { fruit: "berry", n: 1 } },
  { id: "deco-nest", slot: "deco", icon: "🪺", name: "새 둥지", price: { fruit: "apple", n: 2 } },
  { id: "deco-tulip", slot: "deco", icon: "🌷", name: "튤립 화단", price: { fruit: "blossom", n: 2 } },
  { id: "deco-tree", slot: "deco", icon: "🌳", name: "큰 나무", price: { fruit: "apple", n: 4 } },
  { id: "deco-rabbit", slot: "deco", icon: "🐇", name: "토끼", price: { fruit: "berry", n: 4 } },
  { id: "deco-cat", slot: "deco", icon: "🐈", name: "고양이", price: { fruit: "orange", n: 4 } },
  { id: "deco-fountain", slot: "deco", icon: "⛲", name: "분수", price: { fruit: "blossom", n: 6 } },
  { id: "deco-rainbow", slot: "deco", icon: "🌈", name: "무지개", price: { fruit: "apple", n: 10 } },
];

export const itemById = (id: string | null) => SHOP.find((i) => i.id === id);

const FRUIT_KEYS: Fruit[] = ["berry", "apple", "orange", "blossom"];
const zero = (): Record<Fruit, number> => ({ berry: 0, apple: 0, orange: 0, blossom: 0 });

// 정원에 열린 열매 (지금까지 모은 물방울만큼)
export function grownFruits(data: StoreData): Record<Fruit, number> {
  const t = gardenTotals(data);
  const out = zero();
  for (const f of FRUITS) out[f.key] = t[f.area];
  return out;
}

// 아직 따지 않은 열매
export function readyFruits(data: StoreData): Record<Fruit, number> {
  const grown = grownFruits(data);
  const out = zero();
  for (const k of FRUIT_KEYS) out[k] = Math.max(0, grown[k] - data.village.harvested[k]);
  return out;
}

// 바구니에 있는 열매 = 딴 열매 − 산 물건 값
export function basket(v: Village): Record<Fruit, number> {
  const out = { ...v.harvested };
  for (const id of v.owned) {
    const item = itemById(id);
    if (item) out[item.price.fruit] -= item.price.n;
  }
  for (const k of FRUIT_KEYS) out[k] = Math.max(0, out[k]);
  return out;
}

export const total = (r: Record<Fruit, number>) => FRUIT_KEYS.reduce((n, k) => n + r[k], 0);

// ───────── 바꾸기 ─────────

function updateVillage(change: (v: Village) => Village) {
  updateStore((data) => ({ ...data, village: change(data.village ?? emptyVillage()) }));
}

// 열매 따기: how 개수만큼 (기본 1개)
export function harvest(fruit: Fruit, how = 1) {
  updateStore((data) => {
    const ready = readyFruits(data)[fruit];
    const n = Math.min(how, ready);
    if (n <= 0) return data;
    const v = data.village;
    return { ...data, village: { ...v, harvested: { ...v.harvested, [fruit]: v.harvested[fruit] + n } } };
  });
}

export function harvestAll() {
  updateStore((data) => {
    const ready = readyFruits(data);
    const v = data.village;
    const harvested = { ...v.harvested };
    for (const k of FRUIT_KEYS) harvested[k] += ready[k];
    return { ...data, village: { ...v, harvested } };
  });
}

// 바구니 열매로 물건 사기. 사면 바로 입히거나 놓아 줍니다.
export function buy(id: string): boolean {
  let ok = false;
  updateVillage((v) => {
    const item = itemById(id);
    if (!item || v.owned.includes(id)) return v;
    if (basket(v)[item.price.fruit] < item.price.n) return v;
    ok = true;
    return use({ ...v, owned: [...v.owned, id] }, item);
  });
  return ok;
}

function use(v: Village, item: ShopItem): Village {
  if (item.slot === "deco") return v.decos.includes(item.id) ? v : { ...v, decos: [...v.decos, item.id] };
  return { ...v, [item.slot]: item.id };
}

// 가진 물건을 입기/벗기, 놓기/치우기
export function toggleUse(id: string) {
  updateVillage((v) => {
    const item = itemById(id);
    if (!item || !v.owned.includes(id)) return v;
    if (item.slot === "deco") {
      return v.decos.includes(id) ? { ...v, decos: v.decos.filter((d) => d !== id) } : { ...v, decos: [...v.decos, id] };
    }
    return v[item.slot] === id ? { ...v, [item.slot]: null } : { ...v, [item.slot]: id };
  });
}

export function isUsing(v: Village, item: ShopItem) {
  return item.slot === "deco" ? v.decos.includes(item.id) : v[item.slot] === item.id;
}
