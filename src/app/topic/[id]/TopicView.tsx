"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Side, Topic } from "@/lib/topics";
import { aiGradient, categoryTheme, mark, sideStyle } from "@/lib/theme";
import { useStore } from "@/lib/store";

const label = (s: Side) => (s === "pro" ? "긍정" : "부정");
const textColor = (s: Side) => (s === "pro" ? "text-pro" : "text-con");

export default function TopicView({ topic }: { topic: Topic }) {
  const { state, vote, setNickname, addOpinion, toggleLike } = useStore();
  const myVote = state.votes[topic.id];
  const theme = categoryTheme[topic.category];

  const counts = {
    pro: topic.baseVotes.pro + (myVote === "pro" ? 1 : 0),
    con: topic.baseVotes.con + (myVote === "con" ? 1 : 0),
  };
  const total = counts.pro + counts.con;
  const proPct = total ? Math.round((counts.pro / total) * 100) : 0;
  const conPct = total ? 100 - proPct : 0;
  const majority: Side | null = proPct === conPct ? null : proPct > conPct ? "pro" : "con";

  return (
    <main className="pb-20">
      <header className="px-6 pb-10 pt-6 text-white" style={{ background: theme.gradient }}>
        <Link href="/" className="text-[15px] font-medium text-white/90">
          ‹ 오늘의 생각
        </Link>
        <p className="mt-10 text-[13px] font-medium text-white/80">{topic.category}</p>
        <h1 className="mt-2 text-[30px] font-semibold leading-[1.25] tracking-[-0.03em]">{topic.title}</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-white/90">{topic.description}</p>
      </header>

      <div className="-mt-5 rounded-t-[28px] bg-canvas px-6 pt-8">
        {!myVote ? (
          <section>
            <p className="text-center text-[15px] font-semibold text-mute">당신의 생각은?</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {(["pro", "con"] as Side[]).map((s) => (
                <button
                  key={s}
                  onClick={() => vote(topic.id, s)}
                  className="rounded-[22px] py-6 text-[20px] font-semibold shadow-[0_8px_20px_-12px_rgba(0,0,0,0.3)] transition active:scale-95"
                  style={sideStyle(s)}
                >
                  <span className="mr-1.5 text-[17px]">{mark(s)}</span>
                  {label(s)}
                </button>
              ))}
            </div>
            <p className="mt-10 text-center text-[13px] leading-relaxed text-mute">
              투표하면 결과와 AI의 생각,
              <br />
              다른 사람들의 의견이 열려요.
            </p>
          </section>
        ) : (
          <div className="space-y-5">
            <ResultCard proPct={proPct} conPct={conPct} total={total} myVote={myVote} sampleVotes={topic.baseVotes.pro + topic.baseVotes.con > 0} />
            <AiCard topic={topic} majority={majority} majorityPct={Math.max(proPct, conPct)} myVote={myVote} />
            <OpinionForm
              side={myVote}
              nickname={state.nickname}
              onNickname={setNickname}
              onSubmit={(text) => addOpinion(topic.id, text)}
            />
            <OpinionList
              opinions={[...(state.opinions[topic.id] ?? []), ...topic.opinions]}
              likes={state.likes}
              onLike={toggleLike}
            />
          </div>
        )}
      </div>
    </main>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-[24px] bg-card p-6 ${className}`}>{children}</section>;
}

function ResultCard({
  proPct,
  conPct,
  total,
  myVote,
  sampleVotes,
}: {
  proPct: number;
  conPct: number;
  total: number;
  myVote: Side;
  sampleVotes: boolean;
}) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <Card>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[13px] font-semibold text-pro">긍정</p>
          <p className="text-[40px] font-semibold leading-none tracking-[-0.04em] text-pro">{proPct}%</p>
        </div>
        <div className="text-right">
          <p className="text-[13px] font-semibold text-con">부정</p>
          <p className="text-[40px] font-semibold leading-none tracking-[-0.04em] text-con">{conPct}%</p>
        </div>
      </div>
      <div className="mt-5 flex h-3 gap-1">
        <div
          className="rounded-full transition-[width] duration-700 ease-out"
          style={{ width: shown ? `${proPct}%` : "0%", background: sideStyle("pro").background }}
        />
        <div
          className="rounded-full transition-[width] duration-700 ease-out"
          style={{ width: shown ? `${conPct}%` : "0%", background: sideStyle("con").background }}
        />
      </div>
      <p className="mt-4 text-[13px] text-mute">
        {total.toLocaleString()}명 참여{total > 1 && sampleVotes ? " (나 빼고는 예시)" : ""} · 나는{" "}
        <span className={`font-semibold ${textColor(myVote)}`}>{mark(myVote)} {label(myVote)}</span>
      </p>
    </Card>
  );
}

function AiCard({
  topic,
  majority,
  majorityPct,
  myVote,
}: {
  topic: Topic;
  majority: Side | null;
  majorityPct: number;
  myVote: Side;
}) {
  const ai = topic.ai;
  const split = majority !== null && majority !== ai.side;
  const meWithAi = myVote === ai.side;

  return (
    <section
      className="rounded-[24px] p-6 text-white"
      style={{ background: aiGradient }}
    >
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold text-white/70">AI의 생각</p>
        {split && (
          <span className="rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold">AI와 사람이 갈렸어요</span>
        )}
      </div>
      <p className="mt-3 text-[28px] font-semibold tracking-[-0.03em]">
        <span>{mark(ai.side)} {label(ai.side)}</span>
        <span className="ml-2 text-[15px] font-medium text-white/65">{ai.confidence}% 확신</span>
      </p>
      <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-white/90">
        {ai.reasons.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <p className="mt-5 text-[13px] leading-relaxed text-white/65">{ai.humanAngle}</p>

      <div className="mt-6 grid grid-cols-3 gap-2 rounded-[18px] bg-white/10 p-2 text-center">
        <Compare title="사람들" value={majority ? `${mark(majority)} ${majorityPct}%` : "반반"} />
        <Compare title="AI" value={`${mark(ai.side)} ${label(ai.side)}`} />
        <Compare title="나" value={`${mark(myVote)} ${label(myVote)}`} />
      </div>
      <p className="mt-4 text-center text-[15px] font-semibold">
        {meWithAi ? "당신은 AI와 같은 생각이에요" : "당신은 AI와 다르게 생각했어요"}
      </p>
    </section>
  );
}

function Compare({ title, value }: { title: string; value: string }) {
  return (
    <div className="py-2">
      <p className="text-[12px] text-white/65">{title}</p>
      <p className="mt-0.5 text-[15px] font-semibold">{value}</p>
    </div>
  );
}

function OpinionForm({
  side,
  nickname,
  onNickname,
  onSubmit,
}: {
  side: Side;
  nickname: string;
  onNickname: (n: string) => void;
  onSubmit: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const max = 200;

  return (
    <Card>
      <p className="text-[17px] font-semibold">왜 그렇게 생각했나요?</p>
      <form
        className="mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          const t = text.trim();
          if (!t) return;
          onSubmit(t);
          setText("");
          setSent(true);
        }}
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, max))}
          rows={3}
          placeholder={`${label(side)}을 고른 이유를 한 줄로`}
          className="w-full resize-none rounded-[16px] bg-white px-4 py-3 text-[15px] outline-none placeholder:text-mute"
        />
        <div className="mt-3 flex items-center gap-2">
          <input
            value={nickname}
            onChange={(e) => onNickname(e.target.value.slice(0, 12))}
            placeholder="닉네임"
            className="min-w-0 flex-1 rounded-full bg-white px-4 py-2.5 text-[14px] outline-none placeholder:text-mute"
          />
          <button
            disabled={!text.trim()}
            className="rounded-full px-5 py-2.5 text-[14px] font-semibold transition disabled:opacity-30"
            style={sideStyle(side)}
          >
            올리기
          </button>
        </div>
        {sent && <p className="mt-3 text-[13px] text-mute">의견이 올라갔어요.</p>}
      </form>
    </Card>
  );
}

type Filter = "all" | Side;
type Sort = "likes" | "recent";

function OpinionList({
  opinions,
  likes,
  onLike,
}: {
  opinions: Topic["opinions"];
  likes: Record<string, boolean>;
  onLike: (id: string) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("likes");

  const list = useMemo(() => {
    const withLikes = opinions.map((o) => ({ ...o, likes: o.likes + (likes[o.id] ? 1 : 0) }));
    return withLikes
      .filter((o) => filter === "all" || o.side === filter)
      .sort((a, b) =>
        sort === "likes"
          ? b.likes - a.likes
          : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [opinions, likes, filter, sort]);

  return (
    <section className="pt-4">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex rounded-full bg-card p-1 text-[13px] font-semibold">
          {(["all", "pro", "con"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 transition ${
                filter === f ? "bg-white shadow-sm" : "text-mute"
              }`}
            >
              {f === "all" ? "전체" : `${mark(f)} ${label(f)}`}
            </button>
          ))}
        </div>
        <button
          onClick={() => setSort(sort === "likes" ? "recent" : "likes")}
          className="text-[13px] font-medium text-mute"
        >
          {sort === "likes" ? "공감순" : "최신순"}
        </button>
      </div>

      {list.length === 0 ? (
        <p className="py-10 text-center text-[15px] text-mute">아직 의견이 없어요. 첫 의견을 남겨 주세요.</p>
      ) : (
        <ul className="space-y-3">
          {list.map((o) => {
            const sample = !o.id.startsWith("me-");
            return (
              <li key={o.id} className="rounded-[20px] bg-card p-5">
                <div className="flex items-center gap-2 text-[13px]">
                  <span className={`font-semibold ${textColor(o.side)}`}>
                    {mark(o.side)} {label(o.side)}
                  </span>
                  <span className="text-mute">{o.author}</span>
                  {sample && <span className="ml-auto text-[11px] text-mute/70">예시</span>}
                </div>
                <p className="mt-2 text-[15px] leading-relaxed">{o.text}</p>
                <button
                  onClick={() => onLike(o.id)}
                  className={`mt-3 text-[13px] font-medium ${likes[o.id] ? "text-ink" : "text-mute"}`}
                >
                  {likes[o.id] ? "♥" : "♡"} {o.likes}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
