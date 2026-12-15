"use client";

// 띵킹 화면 곳곳에서 같이 쓰는 작은 조각들.
// 원칙: 질문이 주인공이고, 색은 "의미"에만 쓴다 (긍정 = 진한 녹색, 부정 = 연한 녹색, AI = 가장 진한 녹색).

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Side, Topic } from "@/lib/topics";
import { categoryDot, label } from "@/lib/theme";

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
    <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--c-body,#3b4640)]">
      <span className="h-2 w-2 rounded-full" style={{ background: categoryDot[category] }} />
      {category}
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

/** 긍정/부정 두 버튼. 한쪽으로 기울지 않게 두 버튼은 똑같은 무게로 보인다. */
export function VoteButtons({ onVote, size = "md" }: { onVote: (s: Side) => void; size?: "md" | "lg" }) {
  const lg = size === "lg";
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {(["pro", "con"] as Side[]).map((s) => (
        <button
          key={s}
          onClick={() => onVote(s)}
          className={`group flex items-center justify-center gap-2 rounded-2xl bg-white font-semibold text-[var(--c-strong,#18221d)] shadow-[0_1px_2px_rgba(24,34,29,0.08),0_4px_12px_-6px_rgba(24,34,29,0.18)] transition active:scale-[0.97] active:bg-pro active:text-white ${
            lg ? "h-[132px] flex-col gap-3 rounded-[22px] text-[19px]" : "h-[54px] text-[17px]"
          }`}
        >
          <span className={s === "pro"
                ? "text-[var(--c-body,#3e5248)] group-active:text-white"
                : "text-[var(--c-soft,#6e8479)] group-active:text-white"}>
            <Mark side={s} size={lg ? 34 : 18} stroke={lg ? 3 : 2.4} />
          </span>
          {label(s)}
        </button>
      ))}
    </div>
  );
}

/** 투표 결과 한 줄 막대. 아래에 나와 AI가 어느 쪽인지 표시한다. */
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

  const who = (s: Side) =>
    [me === s && "나", ai === s && "AI"].filter(Boolean) as string[];

  const num = big ? "text-[44px]" : "text-[30px]";

  return (
    <div className="reveal">
      <div className="flex items-end justify-between">
        <div className="text-pro">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold">
            <Mark side="pro" size={13} /> 긍정
          </p>
          <p className={`${num} font-bold leading-none tracking-[-0.045em]`}>
            {proPct}
            <span className="text-[0.5em] font-semibold">%</span>
          </p>
        </div>
        <div className="text-right text-con">
          <p className="flex items-center justify-end gap-1.5 text-[13px] font-semibold">
            부정 <Mark side="con" size={13} />
          </p>
          <p className={`${num} font-bold leading-none tracking-[-0.045em]`}>
            {conPct}
            <span className="text-[0.5em] font-semibold">%</span>
          </p>
        </div>
      </div>

      <div className={`mt-3 flex gap-[3px] ${big ? "h-4" : "h-3"}`}>
        <div
          className="rounded-l-full bg-pro transition-[width] duration-700 ease-out"
          style={{ width: shown ? `${proPct}%` : "50%", borderRadius: conPct === 0 ? 999 : undefined }}
        />
        <div
          className="flex-1 rounded-r-full bg-con-bar transition-[width] duration-700 ease-out"
          style={{ borderRadius: proPct === 0 ? 999 : undefined, display: conPct === 0 && shown ? "none" : undefined }}
        />
      </div>

      <div className="mt-2.5 flex justify-between">
        {(["pro", "con"] as Side[]).map((s) => (
          <div key={s} className="flex gap-1.5">
            {who(s).map((w) => (
              <span
                key={w}
                className={`rounded-full px-2.5 py-1 text-[12px] font-bold leading-none ${
                  w === "AI" ? "bg-ai text-white" : "bg-white text-pro shadow-sm"
                }`}
              >
                {w}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** 결과 한 문장: 나·AI·사람들의 관계를 바로 읽히게 */
export function verdict(me: Side, ai: Side) {
  return me === ai ? `AI도 ${label(ai)}을 골랐어요` : `AI는 ${label(ai)}을 골랐어요`;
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

const palette = {
  same: {
    base: "#0f1a14",
    aura: ["#3f7a5a", "#d9b56e", "#7fbf98"],
    accent: "#f4dfa6",
  },
  diff: {
    base: "#1a0e0e",
    aura: ["#8a3f3c", "#c86a55", "#e58a6c"],
    accent: "#ffc9b5",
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
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      navigator.vibrate?.(reveal.me === reveal.ai ? [18, 60, 28] : [40, 50, 60]);
    }, MEET_MS);
    return () => {
      clearTimeout(close);
      clearTimeout(buzz);
    };
  }, [reveal, onDone]);

  if (!reveal) return null;
  const same = reveal.me === reveal.ai;
  const c = same ? palette.same : palette.diff;
  const word = same ? "같은 생각" : "다른 생각";

  return (
    <div
      key={reveal.key}
      role="status"
      aria-live="polite"
      onClick={leave}
      className={`rv ${leaving === reveal.key ? "rv-out" : ""} fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center overflow-hidden text-white ${
        same ? "rv-same" : "rv-diff"
      }`}
      style={{ background: c.base }}
    >
      {/* 바탕: 가운데서 번지는 빛 + 천천히 흐르는 오로라 */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span
          className="rv-bloom absolute left-1/2 top-[42%] h-[160vmax] w-[160vmax] rounded-full"
          style={{ background: `radial-gradient(circle, ${c.aura[0]} 0%, ${c.aura[0]}55 32%, transparent 62%)` }}
        />
        {c.aura.map((col, i) => (
          <span
            key={i}
            className={`rv-aura rv-aura-${i} absolute h-[90vmax] w-[90vmax] rounded-full`}
            style={{ background: `radial-gradient(circle, ${col}aa 0%, ${col}33 38%, transparent 66%)` }}
          />
        ))}
        {sparks.map((p, i) => (
          <span
            key={i}
            className="rv-spark absolute rounded-full bg-white"
            style={
              {
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: p.s,
                height: p.s,
                animationDelay: `${p.d}s`,
                "--t": `${p.t}s`,
              } as React.CSSProperties
            }
          />
        ))}
        {same ? (
          <Fireworks colors={["#ffffff", c.accent, c.aura[2]]} />
        ) : (
          <span className="rv-strike-flash absolute inset-0 bg-white" />
        )}
        {/* 아주 옅은 결 (고급스러운 질감) */}
        <span className="rv-grain absolute inset-0" />
      </div>

      {/* 나 · AI */}
      <div className={`relative h-[150px] w-full ${same ? "" : "rv-jolt"}`}>
        <span
          aria-hidden
          className="rv-halo absolute left-1/2 top-[54px] h-[260px] w-[260px] rounded-full"
          style={{ background: `radial-gradient(circle, #ffffff 0%, ${c.accent}aa 22%, transparent 64%)` }}
        />
        {same && (
          <span
            aria-hidden
            className="rv-ring absolute left-1/2 top-[54px] h-[220px] w-[220px] rounded-full border"
            style={{ borderColor: `${c.accent}cc` }}
          />
        )}
        {!same && <Lightning glow={c.accent} />}
        <Orb who="나" side={reveal.me} tint={c.aura[0]} glow={c.aura[2]} dir={-1} same={same} />
        <Orb who="AI" side={reveal.ai} tint={c.aura[1]} glow={c.accent} dir={1} same={same} />
      </div>

      {/* 글씨 */}
      <div className="relative mt-4 px-6 text-center">
        <p className="rv-eyebrow text-[13px] font-semibold uppercase tracking-[0.22em]" style={{ color: c.accent }}>
          나와 AI는
        </p>
        <p className="mt-3 whitespace-nowrap text-[50px] font-[780] leading-none tracking-[-0.055em]">
          {[...word].map((ch, i) => (
            <span
              key={i}
              className="rv-char inline-block"
              style={{ animationDelay: `${0.86 + i * 0.07}s`, width: ch === " " ? "0.28em" : undefined }}
            >
              {ch}
            </span>
          ))}
        </p>
        <span
          aria-hidden
          className="rv-line mx-auto mt-5 block h-px w-24"
          style={{ background: `linear-gradient(90deg, transparent, ${c.accent}, transparent)` }}
        />
        <p className="rv-sub mt-4 text-[15px] font-medium text-white/80">
          {same ? `둘 다 ${label(reveal.me)}을 골랐어요` : `나는 ${label(reveal.me)}, AI는 ${label(reveal.ai)}`}
        </p>
      </div>

      <p className="rv-hint absolute bottom-[max(28px,env(safe-area-inset-bottom))] text-[12px] text-white/45">
        눌러서 닫기
      </p>
    </div>
  );
}

function Orb({
  who,
  side,
  tint,
  glow,
  dir,
  same,
}: {
  who: string;
  side: Side;
  tint: string;
  glow: string;
  dir: -1 | 1;
  same: boolean;
}) {
  // 같으면 맞닿아 하나처럼, 다르면 멀리 밀려난다
  const rest = same ? 42 : 106;
  return (
    <div
      className={`absolute left-1/2 top-[54px] ${same ? "rv-orb-same" : "rv-orb-diff"}`}
      style={{ "--from": `${dir * 62}vw`, "--meet": `${dir * 36}px`, "--rest": `${dir * rest}px` } as React.CSSProperties}
    >
      <div className="-ml-[42px] -mt-[42px] flex flex-col items-center">
        {/* 유리 구슬: 위쪽 반사광 + 색 머금은 속 + 가는 테두리 */}
        <span
          className="relative flex h-[84px] w-[84px] items-center justify-center rounded-full"
          style={{
            background: `radial-gradient(circle at 32% 24%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 34%, transparent 60%), radial-gradient(circle at 50% 80%, ${tint}ee 0%, ${tint}88 55%, ${tint}55 100%)`,
            boxShadow: `inset 0 0 0 1px rgba(255,255,255,0.4), inset 0 -10px 24px -8px ${glow}88, 0 0 46px -6px ${glow}cc, 0 20px 40px -16px rgba(0,0,0,0.75)`,
          }}
        >
          <Glyph side={side} glow={glow} />
        </span>
        <span className="rv-who mt-3 text-[12px] font-semibold tracking-[0.18em] text-white/85">{who}</span>
      </div>
    </div>
  );
}

/** 배너용 ○ ✕: 굵고 둥근 선이 스르륵 그려지며 빛난다 */
function Glyph({ side, glow }: { side: Side; glow: string }) {
  return (
    <svg
      width={40}
      height={40}
      viewBox="0 0 40 40"
      aria-hidden
      className="rv-glyph"
      style={{ filter: `drop-shadow(0 0 6px ${glow}) drop-shadow(0 0 14px ${glow}aa)` }}
    >
      {side === "pro" ? (
        <circle cx="20" cy="20" r="13" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" pathLength={1} transform="rotate(-90 20 20)" />
      ) : (
        <>
          <path d="M9 9 L31 31" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" pathLength={1} />
          <path d="M31 9 L9 31" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" pathLength={1} className="rv-glyph-2" />
        </>
      )}
    </svg>
  );
}

/** 같을 때: 폭죽이 화면 곳곳에서 차례로 올라가 터진다 */
const BURSTS = [
  { x: 24, y: 20, at: 0.78, c: 1 },
  { x: 77, y: 15, at: 1.0, c: 2 },
  { x: 52, y: 9, at: 1.28, c: 0 },
  { x: 14, y: 64, at: 1.52, c: 2 },
  { x: 86, y: 60, at: 1.7, c: 1 },
];
const RAYS = 16;

function Fireworks({ colors }: { colors: string[] }) {
  return (
    <>
      {BURSTS.map((b, k) => (
        <span key={k} className="absolute" style={{ left: `${b.x}%`, top: `${b.y}%` }}>
          {/* 쏘아 올리는 꼬리 */}
          <span
            className="rv-rocket absolute -left-px top-0 h-10 w-[2px] rounded-full"
            style={{ animationDelay: `${b.at - 0.42}s`, background: `linear-gradient(${colors[b.c]}, transparent)` }}
          />
          {/* 터지는 순간의 빛 */}
          <span
            className="rv-pop absolute -left-[40px] -top-[40px] h-20 w-20 rounded-full"
            style={{ animationDelay: `${b.at}s`, background: `radial-gradient(circle, #fff 0%, ${colors[b.c]}99 30%, transparent 70%)` }}
          />
          {Array.from({ length: RAYS }, (_, i) => (
            <span key={i} className="absolute left-0 top-0" style={{ transform: `rotate(${(360 / RAYS) * i + k * 9}deg)` }}>
              <span
                className="rv-ray absolute -left-px h-[14px] w-[2.5px] rounded-full"
                style={
                  {
                    animationDelay: `${b.at}s`,
                    background: `linear-gradient(${i % 3 ? colors[b.c] : "#fff"}, transparent)`,
                    "--d": `${-(58 + (i % 4) * 14 + (k % 2) * 12)}px`,
                  } as React.CSSProperties
                }
              />
            </span>
          ))}
        </span>
      ))}
    </>
  );
}

/** 다를 때: 하늘에서 번개가 둘 사이로 내리꽂히고 화면이 번쩍인다 */
function Lightning({ glow }: { glow: string }) {
  const bolt = "M34 0 L22 70 L38 74 L18 150 L34 154 L14 236 L30 240 L24 300";
  const branch = "M22 70 L6 104 L14 108 L2 140";
  return (
    <>
      <svg
        aria-hidden
        viewBox="0 0 48 300"
        preserveAspectRatio="none"
        className="rv-bolt pointer-events-none absolute left-1/2 top-[54px] h-[min(50vh,420px)] w-[64px] -translate-x-1/2 -translate-y-full overflow-visible"
        style={{ filter: `drop-shadow(0 0 6px #fff) drop-shadow(0 0 18px ${glow})` }}
      >
        <path d={bolt} fill="none" stroke={glow} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" opacity="0.55" pathLength={1} className="rv-bolt-path" />
        <path d={bolt} fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="rv-bolt-path" />
        <path d={branch} fill="none" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="rv-bolt-path rv-bolt-branch" />
      </svg>
      {/* 내리꽂힌 자리에서 튀는 불꽃 */}
      <span aria-hidden className="pointer-events-none absolute left-1/2 top-[54px]">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="absolute left-0 top-0" style={{ transform: `rotate(${i * 30 + 15}deg)` }}>
            <span
              className="rv-zap absolute -left-px h-[10px] w-[2px] rounded-full bg-white"
              style={{ "--d": `${-(30 + (i % 3) * 14)}px`, boxShadow: `0 0 6px ${glow}` } as React.CSSProperties}
            />
          </span>
        ))}
      </span>
    </>
  );
}
