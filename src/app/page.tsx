"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { topics, isUpcoming, type Topic } from "@/lib/topics";
import { categoryTheme } from "@/lib/theme";
import { useStore } from "@/lib/store";
import { skyLabel, useSeoulWeather } from "@/lib/weather";
import WeatherBackground from "./WeatherBackground";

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

export default function Home() {
  const { state } = useStore();
  const minute = useSyncExternalStore(subscribeMinute, currentMinute, () => null);
  const now = minute === null ? null : new Date(minute);
  const weather = useSeoulWeather();

  return (
    <main className="relative px-6 pb-16 pt-14">
      <WeatherBackground weather={weather} />
      <header className="mb-10">
        <p className="text-[13px] font-semibold uppercase tracking-wide text-mute">
          {now ? `${now.getMonth() + 1}월 ${now.getDate()}일 ${weekday[now.getDay()]}요일` : " "}
          {weather && ` · 서울 ${!weather.isDay && weather.sky === "clear" ? "맑은 밤" : skyLabel[weather.sky]} ${weather.temp}°`}
        </p>
        <h1 className="mt-1 text-[34px] font-semibold leading-tight tracking-[-0.035em]">오늘의 생각</h1>
      </header>

      <ul className="space-y-5">
        {topics.map((t) => {
          const locked = now ? isUpcoming(t, now) : false;
          const voted = state.votes[t.id];
          const theme = categoryTheme[t.category];

          const card = (
            <div
              className={`relative overflow-hidden rounded-[28px] p-6 text-white shadow-[0_12px_28px_-16px_rgba(0,0,0,0.45)] transition active:scale-[0.98] ${
                locked ? "opacity-45 grayscale" : ""
              }`}
              style={{ background: theme.gradient }}
            >
              <div className="flex items-center justify-between text-[13px] font-medium text-white/90">
                <span>{t.category}</span>
                <span>{now ? timeLabel(t, now) : ""}</span>
              </div>
              <p className="mt-8 text-[23px] font-semibold leading-[1.35] tracking-[-0.03em]">
                {locked ? "곧 공개돼요" : t.title}
              </p>
              <div className="mt-6 text-[13px] font-medium text-white/90">
                {voted ? `투표 완료 · ${voted === "pro" ? "○ 긍정" : "✕ 부정"}` : locked ? " " : "투표하기 →"}
              </div>
            </div>
          );
          return (
            <li key={t.id}>
              {locked ? card : <Link href={`/topic/${t.id}`}>{card}</Link>}
            </li>
          );
        })}
      </ul>

      <footer className="mt-12 space-y-2 text-center text-[12px] text-mute">
        <p>주제는 AI가 하루 1~4번 올려요. 지금은 시험용 주제예요.</p>
        <Link href="/privacy" className="underline underline-offset-2">
          개인정보처리방침
        </Link>
      </footer>
    </main>
  );
}
