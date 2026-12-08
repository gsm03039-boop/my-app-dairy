// 🤍 마음 돌봄 센터에서 쓰는 글과 연락처입니다.
// 이 앱은 진단하거나 치료하지 않고, 전문 상담을 대신하지 않습니다.
// 연락처는 2026년 12월에 확인한 정보입니다. 바뀌면 여기만 고치면 됩니다.

export type Emotion = { key: string; icon: string; label: string; rest: boolean };

// rest: true → 고르면 "아무것도 못 하는 날 모드"로 화면을 단순하게 바꿉니다.
export const EMOTIONS: Emotion[] = [
  { key: "sad", icon: "😢", label: "너무 슬퍼요", rest: true },
  { key: "nothing", icon: "🫥", label: "아무것도 하기 싫어요", rest: true },
  { key: "anxious", icon: "😰", label: "불안하고 답답해요", rest: false },
  { key: "numb", icon: "😶", label: "감정이 느껴지지 않아요", rest: true },
  { key: "tears", icon: "🥲", label: "이유 없이 눈물이 나요", rest: true },
  { key: "unsure", icon: "🤍", label: "잘 모르겠어요", rest: true },
];

// 아무것도 못 하는 날: 해도 되고 안 해도 되는 아주 작은 행동
export const REST_ACTIONS: { icon: string; text: string; sub: string }[] = [
  { icon: "💧", text: "물 한 모금 마시기", sub: "한 모금이면 충분해요." },
  { icon: "🛋️", text: "편안한 자세로 쉬기", sub: "누워도, 기대도 괜찮아요." },
  { icon: "🪟", text: "창밖 바라보기", sub: "하늘이나 나무를 잠깐 봐요." },
  { icon: "🎧", text: "좋아하는 음악 듣기", sub: "아래 마음 음악도 있어요." },
  { icon: "☁️", text: "아무것도 하지 않고 쉬기", sub: "이것도 충분히 좋은 선택이에요." },
];

export const COMFORT_SENTENCES = [
  "지금 이 순간을 버티고 있는 것만으로도 충분해요.",
  "오늘은 아무것도 하지 않아도 괜찮은 날이에요.",
  "마음이 무거운 날은 천천히 가도 돼요.",
  "힘든 마음이 드는 건 당신 잘못이 아니에요.",
  "지금 느끼는 감정은 지나가는 날씨 같은 거예요.",
  "쉬는 것도 나를 돌보는 일이에요.",
  "당신은 생각보다 많은 걸 견뎌 왔어요.",
  "누군가에게 기대는 건 약한 게 아니에요.",
  "오늘 하루를 다 해내지 않아도 괜찮아요.",
  "숨 한 번 고르는 것으로도 오늘은 충분해요.",
  "작은 것 하나 못 해도, 당신은 여전히 소중해요.",
  "내일의 일은 내일의 나에게 맡겨도 돼요.",
  "지금 여기 있어 줘서 고마워요.",
  "울어도 괜찮아요. 눈물도 마음이 쉬는 방법이에요.",
  "천천히, 아주 천천히여도 괜찮아요.",
];

export const HELP_MESSAGES = [
  "나 오늘 마음이 많이 힘들어. 특별한 해결책을 원하는 건 아니고 그냥 옆에 있어 줬으면 좋겠어.",
  "요즘 혼자 감당하기 힘든 마음이 있어. 오늘 잠깐 통화할 수 있을까?",
  "답장 안 해도 괜찮아. 그냥 내가 요즘 좀 힘들다는 걸 알아줬으면 해서 보내.",
  "지금 혼자 있기가 힘들어. 혹시 잠깐 와 줄 수 있어?",
];

export type Contact = { name: string; number: string; tel: string; desc: string };

export const CONTACTS: Contact[] = [
  { name: "자살예방상담전화", number: "109", tel: "109", desc: "24시간 · 본인이나 가족, 지인 누구나" },
  { name: "정신건강 위기상담전화", number: "1577-0199", tel: "15770199", desc: "24시간 · 정신건강 위기 상담" },
  { name: "경찰 (긴급 상황)", number: "112", tel: "112", desc: "지금 위험한 상황일 때" },
  { name: "구급 (긴급 상황)", number: "119", tel: "119", desc: "다쳤거나 몸이 위급할 때" },
];

// 공식 안내 페이지 (정부 · 공공 사이트)
export const OFFICIAL_LINKS = [
  {
    label: "마들랜(자살예방 SNS 상담) 안내 — 복지로",
    url: "https://www.bokjiro.go.kr/ssis-tbu/cms/pc/news/promotion/1307179_1118.html",
  },
  {
    label: "자살예방상담전화 109 안내 — 보건복지부",
    url: "https://www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1479607",
  },
];

// 스스로를 해칠 수 있다는 뜻으로 읽힐 수 있는 말.
// 앱은 위험을 정확히 알아낼 수 없어요. 이런 말이 보이면 위로 문장 대신 도움받을 곳을 먼저 보여 줄 뿐입니다.
const SAFETY_WORDS = [
  "죽고",
  "죽을",
  "죽어",
  "자살",
  "자해",
  "사라지고 싶",
  "없어지고 싶",
  "살기 싫",
  "살고 싶지",
  "끝내고 싶",
  "목숨",
  "해치고 싶",
];

export const soundsUnsafe = (text: string) => {
  const t = text.replace(/\s+/g, " ");
  return SAFETY_WORDS.some((w) => t.includes(w));
};
