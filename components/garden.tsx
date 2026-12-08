// 성장하는 나의 정원 그림 (SVG로 직접 그립니다. 바깥 그림 파일을 쓰지 않아요)

import type { AreaKey } from "@/lib/day-store";
import { AREAS, plantGrowths, type GardenTotals } from "@/lib/garden";

const LEAF = "#9fc08f";
const LEAF_DARK = "#86ad7a";
const STEM = "#8fb07f";

// 식물 하나. 바닥(0,0)에서 위로 자랍니다. growth: 1 새싹, 2 봉오리, 3 활짝
function Plant({ area, growth }: { area: AreaKey; growth: number }) {
  if (growth === 1) {
    return (
      <g>
        <path d="M0 0 V-10" stroke={STEM} strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="-4" cy="-11" rx="4.5" ry="2.6" fill={LEAF} transform="rotate(-25 -4 -11)" />
        <ellipse cx="4" cy="-12" rx="4.5" ry="2.6" fill={LEAF} transform="rotate(25 4 -12)" />
      </g>
    );
  }

  switch (area) {
    case "parenting": // 작은 분홍 꽃
      return (
        <g>
          <path d="M0 0 V-24" stroke={STEM} strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="-5" cy="-10" rx="5" ry="2.6" fill={LEAF} transform="rotate(-30 -5 -10)" />
          {growth === 2 ? (
            <ellipse cx="0" cy="-27" rx="4" ry="5.5" fill="#f2bccb" />
          ) : (
            <g transform="translate(0 -28)">
              {[0, 72, 144, 216, 288].map((r) => (
                <circle key={r} cx="0" cy="-5" r="4.2" fill="#f4c3d0" transform={`rotate(${r})`} />
              ))}
              <circle r="3" fill="#f6e0a0" />
            </g>
          )}
        </g>
      );
    case "study": // 초록 새싹 → 나무
      return growth === 2 ? (
        <g>
          <path d="M0 0 V-20" stroke={STEM} strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="-6" cy="-14" rx="6" ry="3" fill={LEAF} transform="rotate(-25 -6 -14)" />
          <ellipse cx="6" cy="-18" rx="6" ry="3" fill={LEAF} transform="rotate(25 6 -18)" />
          <ellipse cx="0" cy="-23" rx="3.5" ry="4.5" fill={LEAF_DARK} />
        </g>
      ) : (
        <g>
          <rect x="-2.5" y="-20" width="5" height="20" rx="2" fill="#b99c80" />
          <circle cx="0" cy="-32" r="13" fill="#a8c89a" />
          <circle cx="-9" cy="-25" r="9" fill="#9cbf8d" />
          <circle cx="9" cy="-25" r="9" fill="#9cbf8d" />
          <circle cx="-4" cy="-36" r="2" fill="#c7ddb9" />
        </g>
      );
    case "exercise": // 튼튼한 잎과 꽃
      return (
        <g>
          <path d="M0 0 V-24" stroke={LEAF_DARK} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="-7" cy="-8" rx="8" ry="4" fill={LEAF_DARK} transform="rotate(-20 -7 -8)" />
          <ellipse cx="7" cy="-13" rx="8" ry="4" fill={LEAF} transform="rotate(20 7 -13)" />
          {growth === 2 ? (
            <circle cx="0" cy="-27" r="4" fill="#f1dc98" />
          ) : (
            <g transform="translate(0 -29)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
                <ellipse key={r} cx="0" cy="-5.5" rx="2.6" ry="4.6" fill="#f3df9c" transform={`rotate(${r})`} />
              ))}
              <circle r="3" fill="#e6be6e" />
            </g>
          )}
        </g>
      );
    case "self": // 파스텔 꽃 (튤립)
      return (
        <g>
          <path d="M0 0 V-22" stroke={STEM} strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="5" cy="-9" rx="5" ry="2.6" fill={LEAF} transform="rotate(30 5 -9)" />
          {growth === 2 ? (
            <ellipse cx="0" cy="-25" rx="4" ry="5.5" fill="#d9cbef" />
          ) : (
            <g transform="translate(0 -27)">
              <path d="M-7 -2 Q-8 -12 -3 -13 L0 -8 L3 -13 Q8 -12 7 -2 Q0 5 -7 -2 Z" fill="#dccdf1" />
              <path d="M-3 -13 L0 -8 L3 -13 Q0 -16 -3 -13 Z" fill="#f2cfe0" />
            </g>
          )}
        </g>
      );
  }
}

// 영역마다 식물이 서는 자리
const BED_X: Record<AreaKey, number> = { parenting: 46, study: 122, exercise: 198, self: 274 };
const SPOTS = [
  { x: 0, y: 0 },
  { x: -18, y: 4 },
  { x: 18, y: 4 },
  { x: -9, y: 10 },
  { x: 9, y: 10 },
];

export function Garden({ totals }: { totals: GardenTotals }) {
  const empty = totals.total === 0;
  return (
    <svg viewBox="0 0 320 190" role="img" aria-label="나의 정원 그림" className="garden block h-auto w-full">
      {/* 하늘 · 해 · 구름 */}
      <circle cx="282" cy="34" r="14" fill="#fbe9b7" />
      <g fill="#ffffff" opacity="0.9">
        <ellipse cx="62" cy="36" rx="18" ry="7" />
        <ellipse cx="76" cy="31" rx="12" ry="8" />
        <ellipse cx="190" cy="52" rx="14" ry="5" />
      </g>

      {/* 언덕 */}
      <path d="M0 132 Q80 112 160 124 T320 118 V190 H0 Z" fill="#dcead0" />
      <path d="M0 150 Q90 136 170 146 T320 142 V190 H0 Z" fill="#cfe1c0" />

      {empty ? (
        <g transform="translate(160 146)">
          <ellipse cx="0" cy="2" rx="16" ry="4" fill="#bcd3aa" />
          <ellipse cx="0" cy="-3" rx="6" ry="4.5" fill="#b9946f" className="seed" />
          <path d="M-1 -7 q2 -3 4 -2" stroke="#8fb07f" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </g>
      ) : (
        AREAS.map((a) => {
          const growths = plantGrowths(totals[a.key]);
          return (
            <g key={a.key} transform={`translate(${BED_X[a.key]} 150) scale(1.3)`}>
              <ellipse cx="0" cy="12" rx="30" ry="6" fill="#c3d9b2" />
              {growths.length === 0 ? (
                <ellipse cx="0" cy="8" rx="4" ry="3" fill="#b9946f" opacity="0.7" />
              ) : (
                growths.map((g, i) => (
                  <g key={i} transform={`translate(${SPOTS[i].x} ${SPOTS[i].y}) scale(${i === 0 ? 1 : 0.85})`}>
                    <g className="plant" style={{ animationDelay: `${i * 120}ms` }}>
                      <Plant area={a.key} growth={g} />
                    </g>
                  </g>
                ))
              )}
            </g>
          );
        })
      )}

      {/* 영역 표시 */}
      {!empty &&
        AREAS.map((a) => (
          <text key={a.key} x={BED_X[a.key]} y="185" textAnchor="middle" fontSize="13" fill="#4d554b">
            {a.icon}
          </text>
        ))}
    </svg>
  );
}
