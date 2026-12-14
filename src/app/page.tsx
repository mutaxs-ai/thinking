"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { topics, isClosed, isUpcoming, participation, type Topic } from "@/lib/topics";
import { categoryTheme, mark } from "@/lib/theme";
import { useStore } from "@/lib/store";
import { skyLabel, useSeoulWeather } from "@/lib/weather";
import WeatherBackground from "./WeatherBackground";
import Logo from "./Logo";

function timeLabel(t: Topic, now: Date) {
  if (isUpcoming(t, now)) return `${new Date(t.postedAt).getHours()}시 공개`;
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

const weekday = ["일", "월", "화", "수", "목", "금", "토"];
const DAY = 86_400_000;

export default function Home() {
  const { state } = useStore();
  const minute = useSyncExternalStore(subscribeMinute, currentMinute, () => null);
  const now = minute === null ? null : new Date(minute);
  const weather = useSeoulWeather();

  const today = now ? topics.filter((t) => !isClosed(t, now)) : [];
  const past = now
    ? topics
        .filter((t) => isClosed(t, now))
        .sort((a, b) => +new Date(b.postedAt) - +new Date(a.postedAt))
    : [];

  return (
    <main className="relative px-6 pb-16 pt-14">
      <WeatherBackground weather={weather} />
      <header className="mb-9">
        <Logo height={30} />
        <p className="mt-8 text-[13px] font-semibold tracking-wide text-mute">
          {now ? `${now.getMonth() + 1}월 ${now.getDate()}일 ${weekday[now.getDay()]}요일` : " "}
          {weather &&
            ` · 서울 ${!weather.isDay && weather.sky === "clear" ? "맑은 밤" : skyLabel[weather.sky]} ${weather.temp}°`}
        </p>
        <h1 className="mt-1 text-[34px] font-semibold leading-tight tracking-[-0.035em]">오늘의 생각</h1>
      </header>

      {now && today.length === 0 && (
        <div className="rounded-[28px] bg-card p-6">
          <p className="text-[13px] font-medium text-mute">잠시만요</p>
          <p className="mt-3 text-[22px] font-bold leading-[1.35] tracking-[-0.035em]">곧 새 주제가 올라와요</p>
          <p className="mt-3 text-[14px] leading-relaxed text-mute">
            AI가 매일 7시, 12시, 17시, 20시에 새 주제를 올려요. 그동안 지난 주제에 투표해 보세요.
          </p>
        </div>
      )}

      <ul className="space-y-5">
        {today.map((t) => {
          const locked = now ? isUpcoming(t, now) : false;
          const voted = state.votes[t.id];
          const card = (
            <div
              className={`relative overflow-hidden rounded-[28px] p-6 text-white shadow-[0_12px_28px_-16px_rgba(0,0,0,0.45)] transition active:scale-[0.98] ${
                locked ? "opacity-45 grayscale" : ""
              }`}
              style={{ background: categoryTheme[t.category].gradient }}
            >
              <div className="flex items-center justify-between text-[13px] font-medium text-white/85">
                <span>{t.category}</span>
                <span>{now ? timeLabel(t, now) : ""}</span>
              </div>
              <p className="mt-7 text-[25px] font-bold leading-[1.32] tracking-[-0.035em]">
                {locked ? "곧 공개돼요" : t.title}
              </p>
              <div className="mt-7 min-h-[42px]">
                {voted ? (
                  <span className="text-[14px] font-medium text-white/90">
                    투표 완료 · {mark(voted)} {voted === "pro" ? "긍정" : "부정"}
                  </span>
                ) : (
                  !locked && (
                    <span className="inline-flex rounded-full bg-white px-5 py-2.5 text-[15px] font-semibold text-ink">
                      투표하기
                    </span>
                  )
                )}
              </div>
            </div>
          );
          return <li key={t.id}>{locked ? card : <Link href={`/topic/${t.id}`}>{card}</Link>}</li>;
        })}
      </ul>

      {now && <Popular now={now} />}

      {past.length > 0 && (
        <section className="mt-14">
          <h2 className="text-[24px] font-bold tracking-[-0.035em]">지난 주제</h2>
          <p className="mt-1 text-[12px] text-mute">마감된 주제도 투표하고 결과를 볼 수 있어요.</p>
          <ul className="mt-4 divide-y divide-black/5 overflow-hidden rounded-[24px] bg-card">
            {past.map((t) => (
              <TopicRow key={t.id} topic={t} voted={state.votes[t.id]} />
            ))}
          </ul>
        </section>
      )}

      <footer className="mt-12 space-y-2 text-center text-[12px] text-mute">
        <p>주제는 AI가 매일 7시, 12시, 17시, 20시에 올려요.</p>
        <Link href="/privacy" className="underline underline-offset-2">
          개인정보처리방침
        </Link>
      </footer>
    </main>
  );
}

function Popular({ now }: { now: Date }) {
  const [range, setRange] = useState<"week" | "month">("week");
  const days = range === "week" ? 7 : 30;
  const ranked = topics
    .filter((t) => !isUpcoming(t, now) && participation(t) > 0 && now.getTime() - +new Date(t.postedAt) <= days * DAY)
    .sort((a, b) => participation(b) - participation(a))
    .slice(0, 5);

  return (
    <section className="mt-14">
      <div className="flex items-center justify-between">
        <h2 className="text-[24px] font-bold tracking-[-0.035em]">인기 주제</h2>
        <div className="flex rounded-full bg-card p-1 text-[13px] font-semibold">
          {(["week", "month"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`rounded-full px-4 py-1.5 transition ${range === r ? "bg-white shadow-sm" : "text-mute"}`}
            >
              {r === "week" ? "주간" : "월간"}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-[12px] text-mute">참여한 사람 수(투표 + 의견) 순서예요.</p>
      {ranked.length === 0 && (
        <p className="mt-4 rounded-[24px] bg-card px-5 py-6 text-center text-[14px] leading-relaxed text-mute">
          아직 집계된 참여가 없어요.
          <br />
          모두의 투표를 모으는 기능이 붙으면 여기에 보여요.
        </p>
      )}
      <ol className="mt-4 divide-y divide-black/5 overflow-hidden rounded-[24px] bg-card">
        {ranked.map((t, i) => (
          <li key={t.id}>
            <Link href={`/topic/${t.id}`} className="flex items-center gap-4 px-5 py-4 active:bg-black/5">
              <span className={`w-6 text-[20px] font-bold ${i === 0 ? "text-pro" : "text-con"}`}>{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium">{t.title}</span>
                <span className="text-[12px] text-mute">{participation(t).toLocaleString()}명 참여</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

// 지난 주제 한 줄. 투표 전에는 결과를 숨기는 원칙을 여기서도 지킨다.
function TopicRow({ topic, voted }: { topic: Topic; voted?: "pro" | "con" }) {
  const d = new Date(topic.postedAt);
  const total = topic.baseVotes.pro + topic.baseVotes.con + (voted ? 1 : 0);
  const proVotes = topic.baseVotes.pro + (voted === "pro" ? 1 : 0);
  const pro = total ? Math.round((proVotes / total) * 100) : 0;
  return (
    <li>
      <Link href={`/topic/${topic.id}`} className="block px-5 py-4 active:bg-black/5">
        <div className="flex items-center justify-between text-[12px] text-mute">
          <span>
            {d.getMonth() + 1}월 {d.getDate()}일 · {topic.category}
          </span>
          <span>{voted ? `${mark(voted)} 투표함` : "투표하고 결과 보기"}</span>
        </div>
        <p className="mt-1 text-[15px] font-medium leading-snug">{topic.title}</p>
        {voted && total > 0 && (
          <div className="mt-2 flex items-center gap-2 text-[12px] text-mute">
            <span>○ {pro}%</span>
            <span className="flex h-1.5 flex-1 overflow-hidden rounded-full bg-con-soft">
              <span className="bg-pro" style={{ width: `${pro}%` }} />
            </span>
            <span>✕ {100 - pro}%</span>
          </div>
        )}
      </Link>
    </li>
  );
}
