"use client";

// 띵킹 화면 곳곳에서 같이 쓰는 작은 조각들.
// 원칙: 말풍선 대화형. 마스코트 "띵이"가 질문을 건네고, 큰 동그란 ○ ✕ 버튼으로 답한다.
// 색은 의미에만 쓴다 (긍정 = 말랑한 녹색, 부정 = 복숭아 코랄, AI = 진한 먹색).

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Side, Topic } from "@/lib/topics";
import { categoryDot, categoryEmoji, categoryTint, label } from "@/lib/theme";

// ---------- 시간 ----------

function subscribeMinute(cb: () => void) {
  const id = setInterval(cb, 60_000);
  return () => clearInterval(id);
}
const currentMinute = () => Math.floor(Date.now() / 60_000) * 60_000;

/** 1분마다 바뀌는 지금 시각. 서버에서 그릴 때는 null. */
export function useNow() {
  const minute = useSyncExternalStore(subscribeMinute, currentMinute, () => null);
  return minute === null ? null : new Date(minute);
}

export function timeLeft(t: Topic, now: Date) {
  const left = new Date(t.closesAt).getTime() - now.getTime();
  if (left <= 0) return "마감";
  const h = Math.floor(left / 3_600_000);
  return h > 0 ? `${h}시간 남음` : `${Math.ceil(left / 60_000)}분 남음`;
}

// ---------- 표시 ----------

/** ○ / ✕ 를 글자 대신 선으로 그려서 어떤 화면에서도 또렷하게 */
export function Mark({ side, size = 16, stroke = 2.2 }: { side: Side; size?: number; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      {side === "pro" ? (
        <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth={stroke * (24 / size)} />
      ) : (
        <path
          d="M5.5 5.5 L18.5 18.5 M18.5 5.5 L5.5 18.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke * (24 / size)}
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

/** 남은 시간 (○ 표시와 헷갈리지 않게 아이콘 없이 글자로만) */
export function TimeLeft({ topic, now }: { topic: Topic; now: Date }) {
  return <span className="text-[13px] font-medium text-[var(--c-soft,#6b756f)]">{timeLeft(topic, now)}</span>;
}

export function CategoryTag({ category }: { category: Topic["category"] }) {
  return (
    <span
      className="cute inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[14px]"
      style={{ background: categoryTint[category], color: categoryDot[category] }}
    >
      <span aria-hidden>{categoryEmoji[category]}</span>
      {category}
    </span>
  );
}

// ---------- 마스코트 ----------

export type Mood = "happy" | "think" | "wow";

/** 띵이: 동글동글한 생각 덩어리. 표정으로 상황을 알려 준다. */
export function Mascot({ size = 64, mood = "happy", color = "#a8d5b5", className = "" }: { size?: number; mood?: Mood; color?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden className={`shrink-0 ${className}`}>
      <path d="M40 8 C58 8 72 20 72 40 C72 60 60 72 40 72 C20 72 8 60 8 40 C8 22 22 8 40 8Z" fill={color} />
      <path d="M40 8 C38 2 44 0 46 4" stroke={color} strokeWidth="4" fill="none" strokeLinecap="round" />
      {mood === "wow" ? (
        <>
          <path d="M25 41 Q30 35 35 41" stroke="#2b2b2b" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M45 41 Q50 35 55 41" stroke="#2b2b2b" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="30" cy="40" rx="3.6" ry="4.6" fill="#2b2b2b" />
          <ellipse cx="50" cy="40" rx="3.6" ry="4.6" fill="#2b2b2b" />
          <circle cx="31.3" cy="38.4" r="1.3" fill="#fff" />
          <circle cx="51.3" cy="38.4" r="1.3" fill="#fff" />
        </>
      )}
      <ellipse cx="22" cy="49" rx="5" ry="3" fill="#f4a9a0" opacity=".7" />
      <ellipse cx="58" cy="49" rx="5" ry="3" fill="#f4a9a0" opacity=".7" />
      {mood === "think" ? (
        <circle cx="44" cy="51" r="2.6" fill="#2b2b2b" />
      ) : (
        <path d="M34 50 Q40 57 46 50" stroke="#2b2b2b" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
}

/** AI 얼굴: 먹색 동그라미 안에 AI */
export function AiAvatar({ size = 34 }: { size?: number }) {
  return (
    <span
      className="cute flex shrink-0 items-center justify-center rounded-full bg-ai text-white"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      AI
    </span>
  );
}

export function Chevron({ dir = "right", size = 14 }: { dir?: "right" | "left"; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <path
        d={dir === "right" ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ---------- 투표 ----------

/** 긍정/부정: 크고 동그란 두 버튼. 한쪽으로 기울지 않게 똑같은 크기로, 가운데 vs. */
export function VoteButtons({ onVote, size = "md" }: { onVote: (s: Side) => void; size?: "sm" | "md" | "lg" }) {
  const d = size === "lg" ? 112 : size === "md" ? 100 : 76;
  return (
    <div className={`flex items-start justify-center ${size === "sm" ? "gap-6" : "gap-7"}`}>
      {(["pro", "con"] as Side[]).map((s, i) => (
        <div key={s} className="contents">
          {i === 1 && <span className="cute self-center pb-6 text-[15px] text-faint">vs</span>}
          {/* 아이폰은 웹 진동(vibrate)을 막아 둬서, 누르는 순간 숨은 스위치가 같이 눌리며 "톡" 하는 햅틱이 나게 한다 */}
          <label
            role="button"
            tabIndex={0}
            onClick={() => {
              vibrate(12);
              onVote(s);
            }}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onVote(s))}
            className="cute flex cursor-pointer select-none flex-col items-center gap-2.5 text-[18px] text-ink"
          >
            <HapticSwitch />
            <span
              className={`ball ${s === "pro" ? "ball-pro" : "ball-con"} flex items-center justify-center rounded-full text-white`}
              style={{ width: d, height: d }}
            >
              <Mark side={s} size={d * 0.42} stroke={d * 0.42 * 0.15} />
            </span>
            {label(s)}
          </label>
        </div>
      ))}
    </div>
  );
}

// ---------- 진동 ----------

/** 안드로이드 등: 진짜 진동. 아이폰 사파리는 지원 안 함(아래 HapticSwitch가 대신함). */
export function vibrate(pattern: number | number[]) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  navigator.vibrate?.(pattern);
}

/** 아이폰(사파리 17.4+): 스위치 모양 체크박스가 켜지고 꺼질 때 기기가 "톡" 하고 울린다. 감싼 label을 누르면 같이 눌린다. */
function HapticSwitch() {
  return (
    <input
      type="checkbox"
      aria-hidden
      tabIndex={-1}
      {...{ switch: "" }}
      onClick={(e) => e.stopPropagation()}
      className="pointer-events-none absolute h-px w-px opacity-0"
    />
  );
}

/** 투표 결과: 왼쪽에 나, 오른쪽에 AI(서로 고른 쪽에 서 있음), 가운데 막대 */
export function SplitResult({
  pro,
  con,
  me,
  ai,
  big = false,
}: {
  pro: number;
  con: number;
  me: Side;
  ai: Side;
  big?: boolean;
}) {
  const total = pro + con;
  const proPct = total ? Math.round((pro / total) * 100) : 50;
  const conPct = 100 - proPct;
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const who = (s: Side) => (
    <div className="flex min-w-[52px] flex-col items-center gap-1">
      <div className="flex -space-x-2">
        {me === s && <Mascot size={big ? 40 : 34} mood="happy" />}
        {ai === s && <AiAvatar size={big ? 38 : 32} />}
        {me !== s && ai !== s && <span style={{ height: big ? 40 : 34 }} />}
      </div>
      <span className="cute text-[12px] text-mute">
        {[me === s && "나", ai === s && "AI"].filter(Boolean).join(" · ")}
      </span>
    </div>
  );

  return (
    <div className="reveal">
      <div className="flex items-center gap-2">
        {who("pro")}
        <div className="flex-1">
          <div className={`flex gap-[3px] overflow-hidden rounded-full ${big ? "h-5" : "h-4"}`}>
            <div
              className="rounded-l-full bg-pro-ball transition-[width] duration-700 ease-out"
              style={{ width: shown ? `${proPct}%` : "50%", borderRadius: conPct === 0 ? 999 : undefined }}
            />
            <div
              className="flex-1 rounded-r-full bg-con-ball"
              style={{ borderRadius: proPct === 0 ? 999 : undefined, display: conPct === 0 && shown ? "none" : undefined }}
            />
          </div>
          <div className={`cute mt-1.5 flex justify-between ${big ? "text-[20px]" : "text-[15px]"}`}>
            <span className="text-pro">긍정 {proPct}%</span>
            <span className="text-con">{conPct}% 부정</span>
          </div>
        </div>
        {who("con")}
      </div>
    </div>
  );
}

/** 결과 한 문장: 나·AI·사람들의 관계를 바로 읽히게 */
export function verdict(me: Side, ai: Side) {
  return me === ai ? `🤝 AI랑 생각이 같아요` : `⚡ AI랑 생각이 달라요`;
}

// ---------- 투표 직후 화면 전체를 채우는 "나 × AI" 결과 연출 ----------

export type Reveal = { me: Side; ai: Side; key: number };

const BANNER_MS = 3600; // 보여 주는 시간 (들어오기 0.6초 포함)
const FADE_MS = 650; // 스르륵 사라지는 시간 (globals.css 의 rv-out 과 같은 길이)
const MEET_MS = 720; // 나와 AI가 만나는 순간 (같으면 합쳐지고, 다르면 밀어낸다)
const SPARKS = 26;

// 반짝이 위치는 매번 같게 (화면 깜빡임·서버 렌더 차이 방지)
const sparks = Array.from({ length: SPARKS }, (_, i) => ({
  x: (i * 37 + 11) % 100,
  y: 30 + ((i * 53) % 65),
  s: 2 + (i % 3),
  d: 0.7 + ((i * 13) % 10) / 10,
  t: 2 + (i % 4) * 0.45,
}));

// 말랑한 파스텔: 같으면 민트 + 노랑, 다르면 복숭아 + 코랄
const palette = {
  same: {
    base: "linear-gradient(180deg, #e3f4e8 0%, #f7fcf8 55%, #fffaf0 100%)",
    aura: ["#bfe7cb", "#ffe9a8", "#cdeed6"],
    accent: "#4d9a68",
    pop: ["#73bf8c", "#ffcf5a", "#f39a82", "#9ad7ae"],
  },
  diff: {
    base: "linear-gradient(180deg, #fde6dc 0%, #fff6f1 55%, #fffaf0 100%)",
    aura: ["#fbcdbd", "#ffe3a3", "#f8d6cb"],
    accent: "#d0745c",
    pop: ["#ffcf5a", "#f39a82", "#ffe08a"],
  },
};

/** 투표하자마자 화면 전체가 물들고, 양쪽에서 나와 AI가 다가와 같으면 하나로 합쳐지고 다르면 서로 밀어낸다. 누르면 바로 닫힌다. */
export function VoteRevealBanner({ reveal, onDone }: { reveal: Reveal | null; onDone: () => void }) {
  // 닫을 때도 뚝 끊기지 않게: 먼저 스르륵 사라지는 중(leaving)으로 바꾸고, 다 사라진 뒤 치운다
  const [leaving, setLeaving] = useState<number | null>(null);
  const leave = () => {
    if (!reveal || leaving === reveal.key) return;
    setLeaving(reveal.key);
  };

  useEffect(() => {
    if (!reveal || leaving !== reveal.key) return;
    const t = setTimeout(onDone, FADE_MS);
    return () => clearTimeout(t);
  }, [leaving, reveal, onDone]);

  useEffect(() => {
    if (!reveal) return;
    const close = setTimeout(() => setLeaving(reveal.key), BANNER_MS);
    // 만나는 순간 휴대폰도 같이 울린다 (지원하는 기기만)
    const buzz = setTimeout(() => {
      vibrate(reveal.me === reveal.ai ? [18, 60, 28] : [40, 50, 60]);
    }, MEET_MS);
    return () => {
      clearTimeout(close);
      clearTimeout(buzz);
    };
  }, [reveal, onDone]);

  if (!reveal) return null;
  const same = reveal.me === reveal.ai;
  const c = same ? palette.same : palette.diff;
  const word = same ? "같은 생각!" : "다른 생각!";

  return (
    <div
      key={reveal.key}
      role="status"
      aria-live="polite"
      onClick={leave}
      className={`rv rv-cute ${leaving === reveal.key ? "rv-out" : ""} fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center overflow-hidden text-ink ${
        same ? "rv-same" : "rv-diff"
      }`}
      style={{ background: c.base }}
    >
      {/* 바탕: 가운데서 번지는 몽글몽글한 빛 + 천천히 흐르는 파스텔 구름 */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span
          className="rv-bloom absolute left-1/2 top-[42%] h-[160vmax] w-[160vmax] rounded-full"
          style={{ background: `radial-gradient(circle, #ffffff 0%, #ffffffaa 20%, transparent 55%)` }}
        />
        {c.aura.map((col, i) => (
          <span
            key={i}
            className={`rv-aura rv-aura-${i} absolute h-[90vmax] w-[90vmax] rounded-full`}
            style={{ background: `radial-gradient(circle, ${col} 0%, ${col}88 38%, transparent 66%)` }}
          />
        ))}
        {sparks.map((p, i) => (
          <span
            key={i}
            className="rv-spark rv-confetti absolute"
            style={
              {
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: p.s * 2.4,
                height: p.s * 2.4,
                background: c.pop[i % c.pop.length],
                borderRadius: i % 3 === 0 ? 999 : 2,
                animationDelay: `${p.d}s`,
                "--t": `${p.t}s`,
              } as React.CSSProperties
            }
          />
        ))}
        {same ? <Fireworks colors={c.pop} /> : <span className="rv-strike-flash absolute inset-0 bg-white" />}
      </div>

      {/* 나 · AI */}
      <div className={`relative h-[170px] w-full ${same ? "" : "rv-jolt"}`}>
        <span
          aria-hidden
          className="rv-halo absolute left-1/2 top-[60px] h-[260px] w-[260px] rounded-full"
          style={{ background: `radial-gradient(circle, #ffffff 0%, #ffffffcc 30%, transparent 64%)` }}
        />
        {same && (
          <>
            <span
              aria-hidden
              className="rv-ring absolute left-1/2 top-[60px] h-[220px] w-[220px] rounded-full border-[3px]"
              style={{ borderColor: `${c.accent}66` }}
            />
            <Hearts />
          </>
        )}
        {!same && <Lightning />}
        <Buddy who="나" side={reveal.me} dir={-1} same={same} />
        <Buddy who="AI" side={reveal.ai} dir={1} same={same} />
      </div>

      {/* 글씨 */}
      <div className="relative mt-2 px-6 text-center">
        <p className="rv-eyebrow cute text-[17px] text-mute">나와 AI는</p>
        <p className="cute mt-2 whitespace-nowrap text-[54px] leading-none" style={{ color: c.accent }}>
          {[...word].map((ch, i) => (
            <span
              key={i}
              className="rv-char rv-bounce inline-block"
              style={{ animationDelay: `${0.86 + i * 0.07}s`, width: ch === " " ? "0.28em" : undefined }}
            >
              {ch}
            </span>
          ))}
        </p>
        <p className="rv-sub cute mt-5 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-[16px] shadow-[0_4px_14px_-8px_rgba(60,60,40,0.4)]">
          {same ? (
            <>
              둘 다 <SideChip side={reveal.me} /> 골랐어요
            </>
          ) : (
            <>
              나 <SideChip side={reveal.me} /> AI <SideChip side={reveal.ai} />
            </>
          )}
        </p>
      </div>

      <p className="rv-hint cute absolute bottom-[max(28px,env(safe-area-inset-bottom))] text-[13px] text-faint">
        눌러서 닫기
      </p>
    </div>
  );
}

function SideChip({ side }: { side: Side }) {
  return (
    <span className={`inline-flex items-center gap-1 ${side === "pro" ? "text-pro" : "text-con"}`}>
      <Mark side={side} size={14} stroke={2.6} />
      {label(side)}
    </span>
  );
}

/** 나(띵이)와 AI 친구가 양쪽에서 콩콩 다가온다. 머리 위에는 고른 ○ ✕ 말풍선. */
function Buddy({ who, side, dir, same }: { who: "나" | "AI"; side: Side; dir: -1 | 1; same: boolean }) {
  const rest = same ? 46 : 104;
  return (
    <div
      className={`absolute left-1/2 top-[60px] ${same ? "rv-orb-same" : "rv-orb-diff"}`}
      style={{ "--from": `${dir * 62}vw`, "--meet": `${dir * 40}px`, "--rest": `${dir * rest}px` } as React.CSSProperties}
    >
      <div className="-ml-[45px] -mt-[45px] flex flex-col items-center">
        {/* 고른 쪽 말풍선 */}
        <span
          className={`rv-who absolute -top-[96px] z-10 flex h-10 w-10 items-center justify-center rounded-full text-white shadow-md ${
            side === "pro" ? "bg-pro-ball" : "bg-con-ball"
          }`}
        >
          <Mark side={side} size={20} stroke={3.2} />
        </span>
        <span className="drop-shadow-[0_10px_14px_rgba(60,60,40,0.22)]">
          {who === "나" ? <Mascot size={90} mood={same ? "wow" : "think"} /> : <AiBuddy size={90} happy={same} />}
        </span>
        <span className="rv-who cute mt-1 text-[15px] text-ink-2">{who}</span>
      </div>
    </div>
  );
}

/** AI 친구: 먹색 동글이에 안테나, 네모난 화면 눈 */
function AiBuddy({ size, happy }: { size: number; happy: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden>
      <line x1="40" y1="12" x2="40" y2="4" stroke="#2f3a33" strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="4" r="3.6" fill="#ffcf5a" />
      <rect x="9" y="12" width="62" height="58" rx="26" fill="#2f3a33" />
      <rect x="18" y="27" width="44" height="26" rx="12" fill="#45524a" />
      {happy ? (
        <>
          <path d="M26 42 Q30 36 34 42" stroke="#9ff0b8" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M46 42 Q50 36 54 42" stroke="#9ff0b8" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x="27" y="35" width="6" height="9" rx="3" fill="#ffd0c2" />
          <rect x="47" y="35" width="6" height="9" rx="3" fill="#ffd0c2" />
        </>
      )}
      <ellipse cx="20" cy="58" rx="5" ry="2.6" fill="#f4a9a0" opacity=".55" />
      <ellipse cx="60" cy="58" rx="5" ry="2.6" fill="#f4a9a0" opacity=".55" />
    </svg>
  );
}

/** 같을 때: 둘 사이에서 하트가 퐁퐁 올라온다 */
function Hearts() {
  const hs = [
    { x: -30, d: 0.8, s: 22, c: "#f39a82" },
    { x: 8, d: 0.95, s: 28, c: "#ff8fa3" },
    { x: 34, d: 1.15, s: 18, c: "#ffcf5a" },
    { x: -8, d: 1.35, s: 16, c: "#73bf8c" },
  ];
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-[40px]">
      {hs.map((h, i) => (
        <svg
          key={i}
          width={h.s}
          height={h.s}
          viewBox="0 0 24 24"
          className="rv-heart absolute"
          style={{ left: h.x, animationDelay: `${h.d}s` }}
        >
          <path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill={h.c} />
        </svg>
      ))}
    </span>
  );
}

/** 같을 때: 파스텔 폭죽이 화면 곳곳에서 차례로 터진다 */
const BURSTS = [
  { x: 24, y: 20, at: 0.78, c: 1 },
  { x: 77, y: 15, at: 1.0, c: 2 },
  { x: 52, y: 9, at: 1.28, c: 0 },
  { x: 14, y: 64, at: 1.52, c: 3 },
  { x: 86, y: 60, at: 1.7, c: 1 },
];
const RAYS = 14;

function Fireworks({ colors }: { colors: string[] }) {
  return (
    <>
      {BURSTS.map((b, k) => {
        const col = colors[b.c % colors.length];
        return (
          <span key={k} className="absolute" style={{ left: `${b.x}%`, top: `${b.y}%` }}>
            <span
              className="rv-rocket absolute -left-[2px] top-0 h-10 w-[4px] rounded-full"
              style={{ animationDelay: `${b.at - 0.42}s`, background: `linear-gradient(${col}, transparent)` }}
            />
            <span
              className="rv-pop absolute -left-[30px] -top-[30px] h-[60px] w-[60px] rounded-full"
              style={{ animationDelay: `${b.at}s`, background: `radial-gradient(circle, #fff 0%, ${col}aa 35%, transparent 70%)` }}
            />
            {Array.from({ length: RAYS }, (_, i) => (
              <span key={i} className="absolute left-0 top-0" style={{ transform: `rotate(${(360 / RAYS) * i + k * 9}deg)` }}>
                {/* 동글동글한 점이 퍼진다 */}
                <span
                  className="rv-ray absolute -left-[4px] h-[8px] w-[8px] rounded-full"
                  style={
                    {
                      animationDelay: `${b.at}s`,
                      background: colors[(b.c + i) % colors.length],
                      "--d": `${-(50 + (i % 4) * 12 + (k % 2) * 10)}px`,
                    } as React.CSSProperties
                  }
                />
              </span>
            ))}
          </span>
        );
      })}
    </>
  );
}

/** 다를 때: 만화 같은 노란 번개가 둘 사이로 콰광! */
function Lightning() {
  const bolt = "M36 0 L8 118 L28 122 L10 240 L46 98 L26 94 L46 0 Z";
  return (
    <>
      <svg
        aria-hidden
        viewBox="0 0 48 240"
        className="rv-bolt pointer-events-none absolute left-1/2 top-[70px] h-[min(42vh,340px)] w-[70px] -translate-x-1/2 -translate-y-full overflow-visible"
      >
        <path d={bolt} fill="#ffcf5a" stroke="#2f3a33" strokeWidth="3" strokeLinejoin="round" className="rv-bolt-fill" />
      </svg>
      <span aria-hidden className="pointer-events-none absolute left-1/2 top-[70px]">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="absolute left-0 top-0" style={{ transform: `rotate(${i * 36 + 18}deg)` }}>
            <span
              className="rv-zap absolute -left-[3px] h-[12px] w-[6px] rounded-full"
              style={{ "--d": `${-(28 + (i % 3) * 12)}px`, background: i % 2 ? "#ffcf5a" : "#f39a82" } as React.CSSProperties}
            />
          </span>
        ))}
      </span>
    </>
  );
}
