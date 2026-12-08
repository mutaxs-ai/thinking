"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { topics, isUpcoming, type Topic } from "@/lib/topics";
import { useStore } from "@/lib/store";

function timeLabel(t: Topic, now: Date) {
  if (isUpcoming(t, now)) {
    const d = new Date(t.postedAt);
    return `${d.getHours()}시에 열려요`;
  }
  const left = new Date(t.closesAt).getTime() - now.getTime();
  if (left <= 0) return "마감";
  const h = Math.floor(left / 3_600_000);
  return h > 0 ? `${h}시간 남음` : `${Math.ceil(left / 60_000)}분 남음`;
}

function subscribeMinute(cb: () => void) {
  const id = setInterval(cb, 60_000);
  return () => clearInterval(id);
}
const currentMinute = () => Math.floor(Date.now() / 60_000) * 60_000;

export default function Home() {
  const { state } = useStore();
  const minute = useSyncExternalStore(subscribeMinute, currentMinute, () => null);
  const now = minute === null ? null : new Date(minute);

  return (
    <main className="px-5 pb-12 pt-8">
      <header className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight">띵킹</h1>
        <p className="mt-1 text-sm text-stone-500">
          먼저 투표하고, 생각을 나누고, AI의 생각과 비교해 보세요.
        </p>
      </header>

      <h2 className="mb-3 text-sm font-semibold text-stone-500">오늘의 주제</h2>
      <ul className="space-y-3">
        {topics.map((t) => {
          const locked = now ? isUpcoming(t, now) : false;
          const voted = state.votes[t.id];
          const people =
            t.baseVotes.pro + t.baseVotes.con + (voted ? 1 : 0);
          const card = (
            <div
              className={`rounded-2xl border p-5 transition ${
                locked
                  ? "border-dashed border-stone-300 bg-stone-50 text-stone-400"
                  : "border-stone-200 bg-white hover:border-stone-400"
              }`}
            >
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-stone-600">
                  {t.category}
                </span>
                <span>{now ? timeLabel(t, now) : ""}</span>
              </div>
              <p className="text-lg font-bold leading-snug">
                {locked ? "곧 공개되는 주제" : t.title}
              </p>
              {!locked && (
                <p className="mt-2 text-xs text-stone-500">
                  {people.toLocaleString()}명 참여 (예시)
                  {voted && (
                    <span
                      className={`ml-2 font-semibold ${
                        voted === "pro" ? "text-pro" : "text-con"
                      }`}
                    >
                      · 나는 {voted === "pro" ? "긍정" : "부정"}
                    </span>
                  )}
                </p>
              )}
            </div>
          );
          return (
            <li key={t.id}>
              {locked ? card : <Link href={`/topic/${t.id}`}>{card}</Link>}
            </li>
          );
        })}
      </ul>

      <p className="mt-8 text-center text-xs text-stone-400">
        주제는 AI가 하루 1~4번 올려요. 지금은 시험용 주제예요.
      </p>
      <p className="mt-2 text-center text-xs">
        <Link href="/privacy" className="text-stone-400 underline">
          개인정보처리방침
        </Link>
      </p>
    </main>
  );
}
