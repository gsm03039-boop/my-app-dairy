// 예시 데이터입니다. 실제 사람이나 기관의 기록이 아닙니다.
// 화면(app/page.tsx)이 이 목록을 읽어서 보여 줍니다.

// 기록 한 건의 모양
export type Activity = {
  id: string; // 기록마다 다른 번호
  title: string; // 제목
  date: string; // 날짜 (연-월-일)
  category: string; // 분류
  memo: string; // 메모
};

// 예시 기록 3건 (새 기록이 위에 오게 적었습니다)
export const sampleActivities: Activity[] = [
  {
    id: "3",
    title: "바이브코딩",
    date: "2026-11-05",
    category: "교육",
    memo: "내 작업실 만들기",
  },
  {
    id: "2",
    title: "요가",
    date: "2026-11-03",
    category: "운동",
    memo: "자기 전 전신 요가 10분",
  },
  {
    id: "1",
    title: "모순 (양귀자) 완독함",
    date: "2026-11-02",
    category: "독서",
    memo: "삶은 모순의 연속이다.",
  },
];
