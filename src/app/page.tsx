"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { topics, isClosed, isUpcoming, type Side, type Topic } from "@/lib/topics";
import { categoryDot, categoryEmoji, categoryTintLight, categoryVars, label } from "@/lib/theme";
import { joined, tally, useStore, useSync } from "@/lib/store";
import { skyLabel, useSeoulWeather } from "@/lib/weather";
import WeatherBackground from "./WeatherBackground";
import Logo from "./Logo";
import Consent from "./Consent";
import {
  CategoryTag,
  Chevron,
  Mark,
  Mascot,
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
  const { state, shared, vote } = useStore();
  useSync();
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
  const todo = open.filter((t) => !state.votes[t.id]);
  const done = open.filter((t) => state.votes[t.id]);

  return (
    <main className="relative px-5 pb-20 pt-[max(env(safe-area-inset-top),20px)]">
      <WeatherBackground weather={weather} />
      <VoteRevealBanner reveal={reveal} onDone={closeReveal} />
      <Consent />

      <header className="flex h-12 items-center justify-between">
        <Logo height={24} />
        <p className="text-[13px] font-medium text-mute">
          {now ? `${now.getMonth() + 1}월 ${now.getDate()}일 ${weekday[now.getDay()]}` : ""}
          {weather &&
            ` · ${skyEmoji(weather)} ${weather.temp}°`}
        </p>
      </header>

      {now && <Questions todo={todo} openCount={open.length} now={now} onVote={answer} />}

      {now && done.length > 0 && (
        <section className="mt-10">
          <SectionTitle title="답한 질문 ✔️" sub="AI와 사람들의 생각을 볼 수 있어요" />
          <ul className="mt-3 space-y-3">
            {done.map((t) => (
              <li key={t.id}>
                <AnsweredCard topic={t} myVote={state.votes[t.id]!} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {now && <Popular now={now} votes={state.votes} shared={shared} />}

      {past.length > 0 && (
        <section className="mt-14">
          <SectionTitle title="마감된 질문 📚" sub="마감됐어도 답하고 결과를 볼 수 있어요" />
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
        {" · "}
        <Link href="/terms" className="underline underline-offset-2">
          이용약관
        </Link>
      </footer>
    </main>
  );
}

function skyEmoji(w: { sky: string; isDay: boolean }) {
  if (!w.isDay && w.sky === "clear") return "🌙";
  return { clear: "☀️", cloudy: "☁️", fog: "🌫️", rain: "🌧️", snow: "❄️", storm: "⛈️" }[w.sky] ?? skyLabel[w.sky as keyof typeof skyLabel];
}

function SectionTitle({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        <h2 className="cute text-[23px]">{title}</h2>
        {sub && <p className="mt-0.5 text-[13px] text-mute">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

/** 맨 위: 띵이가 말을 걸고, 아직 안 답한 질문을 한 장씩 옆으로 넘기며 답한다 */
function Questions({
  todo,
  openCount,
  now,
  onVote,
}: {
  todo: Topic[];
  openCount: number;
  now: Date;
  onVote: (t: Topic, s: Side) => void;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const at = Math.min(index, Math.max(todo.length - 1, 0));

  const onScroll = () => {
    const el = rowRef.current;
    if (!el) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };
  const go = (i: number) => {
    const el = rowRef.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  const allDone = todo.length === 0;
  const line = allDone
    ? openCount === 0
      ? "곧 새 질문이 올라와요!"
      : "오늘 질문에 모두 답했어요!"
    : "이건 어떻게 생각해요?";
  const sub = allDone
    ? `다음 질문은 ${nextSlot(now)}에 올라와요`
    : todo.length === 1
      ? "남은 질문 1개"
      : `남은 질문 ${todo.length}개 중 ${at + 1}번째`;

  return (
    <section className="mt-4">
      <div className="text-center">
        <Mascot size={74} mood={allDone ? "wow" : "think"} className="bob mx-auto" />
        <p className="cute mt-1 text-[22px]">{line}</p>
        <p className="mt-1 text-[13.5px] text-mute">{sub}</p>
        {todo.length > 1 && (
          <div className="mt-3 flex justify-center gap-1.5">
            {todo.slice(0, 8).map((t, i) => (
              <button
                key={t.id}
                aria-label={`${i + 1}번째 질문`}
                onClick={() => go(i)}
                className={`h-2 rounded-full transition-all duration-300 ${i === at ? "w-6 bg-pro" : "w-2 bg-pro-soft"}`}
                style={i === at ? undefined : { background: "#cfe0d4" }}
              />
            ))}
          </div>
        )}
      </div>

      {allDone ? (
        <div className="reveal mt-5 rounded-[30px] bg-white p-6 text-center shadow-[0_12px_30px_-14px_rgba(60,90,70,0.35)]">
          <p className="text-[15px] leading-relaxed text-mute">
            AI가 매일 7시, 12시, 17시, 20시에 질문을 올려요.
            <br />
            그동안 아래에서 AI와 사람들의 생각을 구경해 보세요.
          </p>
        </div>
      ) : (
        <div ref={rowRef} onScroll={onScroll} className="snap-row -mx-5 mt-4 flex overflow-x-auto">
          {todo.map((t) => (
            <div key={t.id} className="w-full shrink-0 px-5 pb-6 pt-1">
              <QuestionCard topic={t} now={now} onVote={(s) => onVote(t, s)} />
            </div>
          ))}
        </div>
      )}
      {todo.length > 1 && at < todo.length - 1 && (
        <p className="-mt-2 text-center text-[13px] text-faint">옆으로 넘기면 다음 질문 →</p>
      )}
    </section>
  );
}

/** 질문 카드: 질문을 읽고 그 자리에서 큰 ○ ✕ 로 답한다 */
function QuestionCard({ topic, now, onVote }: { topic: Topic; now: Date; onVote: (s: Side) => void }) {
  const href = `/topic/${topic.id}`;
  const { shared } = useStore();
  const opinionCount = joined(topic, shared).opinions;
  return (
    <article
      className="flex h-full flex-col rounded-[30px] bg-white p-5 pb-6 shadow-[0_12px_30px_-14px_rgba(60,90,70,0.35)]"
      style={categoryVars(topic.category)}
    >
      <Link href={href} className="block">
        <div className="flex items-center justify-between">
          <CategoryTag category={topic.category} />
          <TimeLeft topic={topic} now={now} />
        </div>
        <h3 className="cute mt-4 text-center text-[27px] leading-[1.32] text-[var(--c-strong)]">{topic.title}</h3>
        <p className="mt-2.5 line-clamp-3 text-center text-[14.5px] leading-[1.65] text-[var(--c-body)]">{topic.description}</p>
      </Link>
      <div className="mt-auto pt-6">
        <VoteButtons onVote={onVote} />
        <p className="mt-4 text-center text-[13px] text-faint">
          누르면 결과와 AI의 생각{opinionCount > 0 ? `, 의견 ${opinionCount}개` : ""}가 열려요
        </p>
      </div>
    </article>
  );
}

/** 답한 질문: 나 vs AI 와 사람들 결과를 한눈에 */
function AnsweredCard({ topic, myVote }: { topic: Topic; myVote: Side }) {
  const href = `/topic/${topic.id}`;
  const { shared } = useStore();
  const { pro, con } = tally(topic, myVote, shared);
  return (
    <article
      className="rounded-[26px] p-5"
      style={{ background: categoryTintLight[topic.category], ...categoryVars(topic.category) }}
    >
      <Link href={href} className="block">
        <CategoryTag category={topic.category} />
        <h3 className="cute mt-2.5 text-[19px] leading-[1.38] text-[var(--c-strong)]">{topic.title}</h3>
      </Link>
      <div className="mt-4">
        <SplitResult pro={pro} con={con} me={myVote} ai={topic.ai.side} />
      </div>
      <Link
        href={href}
        className="cute mt-4 flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-[15.5px] text-[var(--c-strong)] active:opacity-70"
      >
        <span>
          {verdict(myVote, topic.ai.side)}
          <span className="ml-1 text-[var(--c-soft)]">· 이유 보기</span>
        </span>
        <Chevron />
      </Link>
    </article>
  );
}

function Popular({ now, votes, shared }: { now: Date; votes: Record<string, Side>; shared: ReturnType<typeof useStore>["shared"] }) {
  const [range, setRange] = useState<"week" | "month">("week");
  const days = range === "week" ? 7 : 30;
  // 인기 기준: 참여 수 = 투표 수 + 의견 수
  const participation = (t: Topic) => {
    const n = joined(t, shared);
    return n.votes + n.opinions;
  };
  const ranked = topics
    .filter((t) => !isUpcoming(t, now) && participation(t) > 0 && now.getTime() - +new Date(t.postedAt) <= days * DAY)
    .sort((a, b) => participation(b) - participation(a))
    .slice(0, 5);

  return (
    <section className="mt-14">
      <SectionTitle
        title="많이 참여한 질문 🔥"
        right={
          <div className="flex rounded-full bg-card p-1 text-[13px] font-semibold">
            {(["week", "month"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`cute rounded-full px-3.5 py-1.5 transition ${range === r ? "bg-pro text-white shadow-sm" : "text-mute"}`}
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
                <span className={`cute w-6 text-center text-[22px] ${i < 3 ? "text-pro" : "text-faint"}`}>
                  {i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[16px] font-semibold">{t.title}</span>
                  <span className="text-[13px] text-mute">
                    {joined(t, shared).votes.toLocaleString()}명 참여
                    {joined(t, shared).opinions > 0 && ` · 의견 ${joined(t, shared).opinions.toLocaleString()}개`}
                    {votes[t.id] ? " · 답함" : ""}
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
  const { shared } = useStore();
  const votes = tally(topic, voted, shared);
  const total = votes.pro + votes.con;
  const pro = total ? Math.round((votes.pro / total) * 100) : 0;
  return (
    <li>
      <Link href={`/topic/${topic.id}`} className="flex items-center gap-4 py-4 active:opacity-60">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-medium text-faint">
            {categoryEmoji[topic.category]} {d.getMonth() + 1}월 {d.getDate()}일 · {topic.category}
          </p>
          <p className="cute mt-1 text-[17px] leading-snug">{topic.title}</p>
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
