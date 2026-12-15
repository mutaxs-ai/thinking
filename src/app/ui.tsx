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

// ---------- 투표 직후 크게 떴다 사라지는 배너 ----------

export type Reveal = { me: Side; ai: Side; key: number };

/** 투표하자마자 "AI와 생각이 같아요 / 달라요"를 화면 가운데에 크게 보여 주고 2.6초 뒤 사라진다. 누르면 바로 닫힌다. */
export function VoteRevealBanner({ reveal, onDone }: { reveal: Reveal | null; onDone: () => void }) {
  useEffect(() => {
    if (!reveal) return;
    const id = setTimeout(onDone, 2600);
    return () => clearTimeout(id);
  }, [reveal, onDone]);

  if (!reveal) return null;
  const same = reveal.me === reveal.ai;

  return (
    <div
      key={reveal.key}
      role="status"
      aria-live="polite"
      onClick={onDone}
      className="reveal-overlay fixed inset-0 z-50 flex items-center justify-center bg-white/55 px-8 backdrop-blur-[6px]"
    >
      <div
        className="reveal-pop w-full max-w-[320px] rounded-[32px] px-6 pb-7 pt-8 text-center text-white shadow-[0_30px_60px_-20px_rgba(20,30,25,0.55)]"
        style={{
          background: same
            ? "linear-gradient(160deg, #4f6a5c 0%, #2f4238 100%)"
            : "linear-gradient(160deg, #2b3631 0%, #171f1b 100%)",
        }}
      >
        <div className="flex items-center justify-center gap-4">
          <Badge who="나" side={reveal.me} />
          <span className="reveal-sign text-[34px] font-bold leading-none text-white/90">{same ? "=" : "≠"}</span>
          <Badge who="AI" side={reveal.ai} dark />
        </div>
        <p className="mt-6 text-[30px] font-[750] leading-[1.2] tracking-[-0.04em]">
          AI와 생각이
          <br />
          {same ? "같아요" : "달라요"}
        </p>
        <p className="mt-3 text-[14px] leading-relaxed text-white/70">
          {same ? `둘 다 ${label(reveal.me)}을 골랐어요` : `나는 ${label(reveal.me)}, AI는 ${label(reveal.ai)}`}
        </p>
      </div>
    </div>
  );
}

function Badge({ who, side, dark = false }: { who: string; side: Side; dark?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span
        className={`flex h-[68px] w-[68px] items-center justify-center rounded-full ${
          dark ? "bg-white text-[#1f2b25]" : "bg-white/15 text-white ring-2 ring-white/40"
        }`}
      >
        <Mark side={side} size={30} stroke={3} />
      </span>
      <span className="text-[13px] font-bold text-white/85">{who}</span>
    </div>
  );
}
