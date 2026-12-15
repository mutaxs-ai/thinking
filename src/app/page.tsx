"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { topics, isClosed, isUpcoming, participation, type Side, type Topic } from "@/lib/topics";
import { categoryDot, categoryTint, categoryTintLight, categoryVars, label } from "@/lib/theme";
import { useStore } from "@/lib/store";
import { skyLabel, useSeoulWeather } from "@/lib/weather";
import WeatherBackground from "./WeatherBackground";
import Logo from "./Logo";
import {
  CategoryTag,
  Chevron,
  Mark,
  SplitResult,
  VoteButtons,
  VoteRevealBanner,
  TimeLeft,
  useNow,
  verdict,
  type Reveal,
} from "./ui";

const weekday = ["일", "월", "화", "수", "목", "금", "토"];
const DAY = 86_400_000;
const SLOTS = [7, 12, 17, 20];

function nextSlot(now: Date) {
  const h = SLOTS.find((s) => s > now.getHours());
  return h ? `${h}시` : "내일 7시";
}

export default function Home() {
  const { state, vote } = useStore();
  const now = useNow();
  const weather = useSeoulWeather();
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const closeReveal = useCallback(() => setReveal(null), []);
  const answer = (t: Topic, s: Side) => {
    vote(t.id, s);
    setReveal({ me: s, ai: t.ai.side, key: Date.now() });
  };

  const open = now
    ? topics
        .filter((t) => !isClosed(t, now) && !isUpcoming(t, now))
        .sort((a, b) => +new Date(b.postedAt) - +new Date(a.postedAt))
    : [];
  const past = now
    ? topics.filter((t) => isClosed(t, now)).sort((a, b) => +new Date(b.postedAt) - +new Date(a.postedAt))
    : [];
  const waiting = open.filter((t) => !state.votes[t.id]).length;
  const [hero, ...rest] = open;

  return (
    <main className="relative px-5 pb-20 pt-[max(env(safe-area-inset-top),20px)]">
      <WeatherBackground weather={weather} />
      <VoteRevealBanner reveal={reveal} onDone={closeReveal} />

      <header className="flex h-12 items-center justify-between">
        <Logo height={24} />
        <p className="text-[13px] font-medium text-mute">
          {now ? `${now.getMonth() + 1}월 ${now.getDate()}일 ${weekday[now.getDay()]}` : ""}
          {weather &&
            ` · ${!weather.isDay && weather.sky === "clear" ? "맑은 밤" : skyLabel[weather.sky]} ${weather.temp}°`}
        </p>
      </header>

      <section className="mt-7">
        <h1 className="text-[32px] font-bold leading-tight tracking-[-0.04em]">오늘의 질문</h1>
        <p className="mt-1.5 text-[15px] text-mute">
          {!now
            ? " "
            : open.length === 0
              ? `다음 질문은 ${nextSlot(now)}에 올라와요`
              : waiting > 0
                ? `${waiting}개의 질문이 당신의 생각을 기다려요`
                : `오늘 질문에 모두 답했어요 · 다음은 ${nextSlot(now)}`}
        </p>
      </section>

      {now && open.length === 0 && (
        <div className="mt-6 rounded-[28px] bg-tint p-6">
          <p className="text-[19px] font-bold tracking-[-0.03em]">곧 새 질문이 올라와요</p>
          <p className="mt-2 text-[15px] leading-relaxed text-mute">
            AI가 매일 7시, 12시, 17시, 20시에 질문을 올려요. 그동안 아래 지난 질문에 답해 보세요.
          </p>
        </div>
      )}

      {now && hero && (
        <div className="mt-6">
          <QuestionCard topic={hero} now={now} myVote={state.votes[hero.id]} onVote={(s) => answer(hero, s)} hero />
        </div>
      )}

      {now && rest.length > 0 && (
        <section className="mt-10">
          <SectionTitle title="지난 질문" sub="아직 답할 수 있어요" />
          <ul className="mt-3 space-y-3">
            {rest.map((t) => (
              <li key={t.id}>
                <QuestionCard topic={t} now={now} myVote={state.votes[t.id]} onVote={(s) => answer(t, s)} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {now && <Popular now={now} votes={state.votes} />}

      {past.length > 0 && (
        <section className="mt-14">
          <SectionTitle title="마감된 질문" sub="마감됐어도 답하고 결과를 볼 수 있어요" />
          <ul className="mt-3 divide-y divide-line">
            {past.map((t) => (
              <PastRow key={t.id} topic={t} voted={state.votes[t.id]} />
            ))}
          </ul>
        </section>
      )}

      <footer className="mt-14 space-y-2 text-center text-[12px] text-faint">
        <p>질문은 AI가 매일 7시, 12시, 17시, 20시에 올려요.</p>
        <Link href="/privacy" className="underline underline-offset-2">
          개인정보처리방침
        </Link>
      </footer>
    </main>
  );
}

function SectionTitle({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        <h2 className="text-[22px] font-bold tracking-[-0.035em]">{title}</h2>
        {sub && <p className="mt-0.5 text-[13px] text-mute">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

/** 홈의 질문 카드: 질문을 읽고 그 자리에서 바로 답한다. 답하면 그 자리에서 결과가 열린다. */
function QuestionCard({
  topic,
  now,
  myVote,
  onVote,
  hero = false,
}: {
  topic: Topic;
  now: Date;
  myVote?: Side;
  onVote: (s: Side) => void;
  hero?: boolean;
}) {
  const href = `/topic/${topic.id}`;
  const pro = topic.baseVotes.pro + (myVote === "pro" ? 1 : 0);
  const con = topic.baseVotes.con + (myVote === "con" ? 1 : 0);
  const opinionCount = topic.opinions.length;

  return (
    <article
      className={`overflow-hidden rounded-[28px] ${
        hero ? "shadow-[0_1px_2px_rgba(24,34,29,0.06),0_16px_40px_-20px_rgba(24,34,29,0.3)]" : ""
      }`}
      style={{
        background: hero ? categoryTint[topic.category] : categoryTintLight[topic.category],
        ...categoryVars(topic.category),
      }}
    >
      <div className={hero ? "p-6" : "p-5"}>
        <Link href={href} className="block">
          <div className="flex items-center justify-between">
            <CategoryTag category={topic.category} />
            <TimeLeft topic={topic} now={now} />
          </div>
          <h3
            className={`mt-3 font-[680] tracking-[-0.035em] text-[var(--c-strong)] ${
              hero ? "text-[27px] leading-[1.3]" : "text-[20px] leading-[1.35]"
            }`}
          >
            {topic.title}
          </h3>
          {hero && <p className="mt-2.5 line-clamp-3 text-[15px] leading-[1.6] text-[var(--c-body)]">{topic.description}</p>}
        </Link>

        <div className={hero ? "mt-6" : "mt-4"}>
          {myVote ? (
            <>
              <SplitResult pro={pro} con={con} me={myVote} ai={topic.ai.side} />
              <Link
                href={href}
                className="mt-4 flex items-center justify-between rounded-2xl bg-white/75 px-4 py-3.5 text-[15px] font-semibold text-[var(--c-strong)] active:bg-white"
              >
                <span>
                  {verdict(myVote, topic.ai.side)}
                  <span className="ml-1.5 font-medium text-[var(--c-soft)]">· 이유 보기</span>
                </span>
                <Chevron />
              </Link>
            </>
          ) : (
            <>
              <VoteButtons onVote={onVote} />
              {hero && (
                <p className="mt-3 text-center text-[13px] text-[var(--c-soft)]">
                  답하면 결과와 AI의 생각{opinionCount > 0 ? `, 의견 ${opinionCount}개` : ""}가 열려요
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}

function Popular({ now, votes }: { now: Date; votes: Record<string, Side> }) {
  const [range, setRange] = useState<"week" | "month">("week");
  const days = range === "week" ? 7 : 30;
  const ranked = topics
    .filter((t) => !isUpcoming(t, now) && participation(t) > 0 && now.getTime() - +new Date(t.postedAt) <= days * DAY)
    .sort((a, b) => participation(b) - participation(a))
    .slice(0, 5);

  return (
    <section className="mt-14">
      <SectionTitle
        title="많이 참여한 질문"
        right={
          <div className="flex rounded-full bg-card p-1 text-[13px] font-semibold">
            {(["week", "month"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`rounded-full px-3.5 py-1.5 transition ${range === r ? "bg-pro text-white shadow-sm" : "text-mute"}`}
              >
                {r === "week" ? "이번 주" : "이번 달"}
              </button>
            ))}
          </div>
        }
      />
      {ranked.length === 0 ? (
        <p className="mt-3 rounded-[22px] bg-card px-5 py-6 text-center text-[14px] leading-relaxed text-mute">
          아직 모인 참여가 없어요.
          <br />
          모두의 투표가 모이기 시작하면 여기에 순위가 생겨요.
        </p>
      ) : (
        <ol className="mt-3 divide-y divide-line">
          {ranked.map((t, i) => (
            <li key={t.id}>
              <Link href={`/topic/${t.id}`} className="flex items-center gap-4 py-4 active:opacity-60">
                <span className={`w-5 text-[22px] font-bold tracking-[-0.04em] ${i < 3 ? "text-pro" : "text-faint"}`}>
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[16px] font-semibold">{t.title}</span>
                  <span className="text-[13px] text-mute">
                    {participation(t).toLocaleString()}명 참여{votes[t.id] ? " · 답함" : ""}
                  </span>
                </span>
                <span className="text-faint">
                  <Chevron />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

// 지난 질문 한 줄. 답하기 전에는 결과를 숨기는 원칙을 여기서도 지킨다.
function PastRow({ topic, voted }: { topic: Topic; voted?: Side }) {
  const d = new Date(topic.postedAt);
  const total = topic.baseVotes.pro + topic.baseVotes.con + (voted ? 1 : 0);
  const proVotes = topic.baseVotes.pro + (voted === "pro" ? 1 : 0);
  const pro = total ? Math.round((proVotes / total) * 100) : 0;
  return (
    <li>
      <Link href={`/topic/${topic.id}`} className="flex items-center gap-4 py-4 active:opacity-60">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-medium text-faint">
            {d.getMonth() + 1}월 {d.getDate()}일 · {topic.category}
          </p>
          <p className="mt-1 text-[16px] font-semibold leading-snug">{topic.title}</p>
          {voted ? (
            <div className="mt-2 flex items-center gap-2 text-[12px] font-semibold">
              <span className="text-pro">{pro}%</span>
              <span className="flex h-1.5 flex-1 gap-[2px] overflow-hidden">
                {pro > 0 && <span className="rounded-full bg-pro" style={{ width: `${pro}%` }} />}
                {pro < 100 && <span className="flex-1 rounded-full bg-con-bar" />}
              </span>
              <span className="text-con">{100 - pro}%</span>
              <span className="ml-1 flex items-center gap-1 text-mute">
                나 <Mark side={voted} size={11} /> {label(voted)}
              </span>
            </div>
          ) : (
            <p
              className="mt-2 inline-flex rounded-full px-3 py-1 text-[12px] font-semibold"
              style={{ background: categoryTintLight[topic.category], color: categoryDot[topic.category] }}
            >
              답하고 결과 보기
            </p>
          )}
        </div>
        <span className="text-faint">
          <Chevron />
        </span>
      </Link>
    </li>
  );
}
