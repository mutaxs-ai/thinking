"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Side, Topic } from "@/lib/topics";
import { useStore } from "@/lib/store";

const label = (s: Side) => (s === "pro" ? "긍정" : "부정");
const textColor = (s: Side) => (s === "pro" ? "text-pro" : "text-con");
const bgSoft = (s: Side) => (s === "pro" ? "bg-pro-soft" : "bg-con-soft");

export default function TopicView({ topic }: { topic: Topic }) {
  const { state, vote, setNickname, addOpinion, toggleLike } = useStore();
  const myVote = state.votes[topic.id];

  const counts = {
    pro: topic.baseVotes.pro + (myVote === "pro" ? 1 : 0),
    con: topic.baseVotes.con + (myVote === "con" ? 1 : 0),
  };
  const total = counts.pro + counts.con;
  const proPct = total ? Math.round((counts.pro / total) * 100) : 0;
  const conPct = total ? 100 - proPct : 0;
  const majority: Side | null = proPct === conPct ? null : proPct > conPct ? "pro" : "con";

  return (
    <main className="pb-16">
      <div className="px-5 pt-6">
        <Link href="/" className="text-sm text-stone-500">
          ← 오늘의 주제
        </Link>
        <p className="mt-5 text-xs text-stone-500">{topic.category}</p>
        <h1 className="mt-1 text-2xl font-extrabold leading-snug">{topic.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600">{topic.description}</p>
      </div>

      {!myVote ? (
        <section className="px-5 pt-8">
          <p className="mb-3 text-sm font-semibold">당신의 생각은?</p>
          <div className="grid grid-cols-2 gap-3">
            {(["pro", "con"] as Side[]).map((s) => (
              <button
                key={s}
                onClick={() => vote(topic.id, s)}
                className={`rounded-2xl py-5 text-lg font-bold text-white transition active:scale-95 ${
                  s === "pro" ? "bg-pro" : "bg-con"
                }`}
              >
                {label(s)}
              </button>
            ))}
          </div>
          <div className="relative mt-8 select-none">
            <div className="space-y-3 blur-sm" aria-hidden>
              <div className="h-10 rounded-xl bg-stone-200" />
              <div className="h-24 rounded-2xl bg-stone-200" />
              <div className="h-16 rounded-2xl bg-stone-100" />
            </div>
            <p className="absolute inset-0 flex items-center justify-center text-center text-sm font-semibold text-stone-600">
              투표하면 결과와 AI의 생각,
              <br />
              다른 사람들의 의견이 열려요
            </p>
          </div>
        </section>
      ) : (
        <>
          <ResultBar proPct={proPct} conPct={conPct} total={total} myVote={myVote} />
          <AiCompare topic={topic} majority={majority} majorityPct={Math.max(proPct, conPct)} myVote={myVote} />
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
        </>
      )}
    </main>
  );
}

function ResultBar({
  proPct,
  conPct,
  total,
  myVote,
}: {
  proPct: number;
  conPct: number;
  total: number;
  myVote: Side;
}) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section className="px-5 pt-8">
      <div className="mb-2 flex items-end justify-between">
        <span className="text-pro">
          <span className="text-3xl font-extrabold">{proPct}%</span>
          <span className="ml-1 text-sm font-semibold">긍정</span>
        </span>
        <span className="text-con">
          <span className="mr-1 text-sm font-semibold">부정</span>
          <span className="text-3xl font-extrabold">{conPct}%</span>
        </span>
      </div>
      <div className="flex h-4 overflow-hidden rounded-full bg-stone-100">
        <div
          className="bg-pro transition-[width] duration-700 ease-out"
          style={{ width: shown ? `${proPct}%` : "0%" }}
        />
        <div
          className="ml-auto bg-con transition-[width] duration-700 ease-out"
          style={{ width: shown ? `${conPct}%` : "0%" }}
        />
      </div>
      <p className="mt-2 text-xs text-stone-500">
        {total.toLocaleString()}명 참여 (나 빼고는 예시 숫자) · 나는{" "}
        <b className={textColor(myVote)}>{label(myVote)}</b>
      </p>
    </section>
  );
}

function AiCompare({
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
  const aiAgreesWithPeople = majority === ai.side;
  const meWithAi = myVote === ai.side;

  return (
    <section className="px-5 pt-8">
      <div className="rounded-2xl bg-ai p-5 text-white">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold tracking-wide text-stone-400">AI의 생각</p>
          {majority && !aiAgreesWithPeople && (
            <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[11px] font-bold text-stone-900">
              AI와 사람이 갈린 주제
            </span>
          )}
        </div>
        <p className="mt-2 text-xl font-bold">
          <span className={ai.side === "pro" ? "text-blue-300" : "text-orange-300"}>
            {label(ai.side)}
          </span>
          <span className="ml-2 text-sm font-normal text-stone-400">
            {ai.confidence}% 정도 기울었어요
          </span>
        </p>
        <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-stone-200">
          {ai.reasons.map((r) => (
            <li key={r}>· {r}</li>
          ))}
        </ul>
        <p className="mt-4 border-t border-white/10 pt-3 text-xs leading-relaxed text-stone-400">
          {ai.humanAngle}
        </p>
        <p className="mt-3 text-[11px] text-stone-500">이 의견은 AI가 주제를 올릴 때 미리 작성했어요.</p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
        <Compare title="사람들" value={majority ? `${label(majority)} ${majorityPct}%` : "반반"} side={majority} />
        <Compare title="AI" value={label(ai.side)} side={ai.side} />
        <Compare title="나" value={label(myVote)} side={myVote} />
      </div>
      <p className="mt-3 text-center text-sm font-semibold">
        {meWithAi ? "당신은 AI와 같은 편이에요" : "당신은 AI와 다르게 생각했어요"}
      </p>
    </section>
  );
}

function Compare({ title, value, side }: { title: string; value: string; side: Side | null }) {
  return (
    <div className={`rounded-xl py-3 ${side ? bgSoft(side) : "bg-stone-100"}`}>
      <p className="text-stone-500">{title}</p>
      <p className={`mt-0.5 font-bold ${side ? textColor(side) : ""}`}>{value}</p>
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
    <section className="px-5 pt-10">
      <p className="text-sm font-semibold">한 줄로 이유를 남겨볼까요?</p>
      <form
        className="mt-3 space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          const t = text.trim();
          if (!t) return;
          onSubmit(t);
          setText("");
          setSent(true);
        }}
      >
        <input
          value={nickname}
          onChange={(e) => onNickname(e.target.value.slice(0, 12))}
          placeholder="닉네임 (비우면 익명)"
          className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-500"
        />
        <div className={`rounded-xl border-2 p-3 ${side === "pro" ? "border-pro/40" : "border-con/40"}`}>
          <span className={`text-xs font-bold ${textColor(side)}`}>{label(side)}</span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, max))}
            rows={3}
            placeholder="왜 그렇게 생각했나요?"
            className="mt-1 w-full resize-none text-sm outline-none"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400">
              {text.length}/{max}
            </span>
            <button
              disabled={!text.trim()}
              className="rounded-lg bg-stone-900 px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-30"
            >
              올리기
            </button>
          </div>
        </div>
        {sent && <p className="text-xs text-stone-500">의견이 올라갔어요.</p>}
      </form>
    </section>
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
    <section className="px-5 pt-10">
      <p className="mb-3 rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-500">
        시험 단계라 &quot;예시&quot; 표시가 있는 의견은 화면 확인용으로 만든 글이에요.
      </p>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex gap-1 text-sm">
          {(["all", "pro", "con"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1 ${
                filter === f ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-600"
              }`}
            >
              {f === "all" ? "전체" : label(f)}
            </button>
          ))}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className="text-xs text-stone-500 outline-none"
        >
          <option value="likes">공감순</option>
          <option value="recent">최신순</option>
        </select>
      </div>

      {list.length === 0 ? (
        <p className="py-8 text-center text-sm text-stone-400">아직 의견이 없어요. 첫 의견을 남겨 주세요.</p>
      ) : (
        <ul className="space-y-3">
          {list.map((o) => (
            <li key={o.id} className="rounded-2xl border border-stone-200 p-4">
              <div className="flex items-center gap-2 text-xs">
                <span className={`rounded-full px-2 py-0.5 font-bold ${bgSoft(o.side)} ${textColor(o.side)}`}>
                  {label(o.side)}
                </span>
                <span className="text-stone-500">{o.author}</span>
                {!o.id.startsWith("me-") && (
                  <span className="ml-auto rounded bg-stone-100 px-1.5 py-0.5 text-[10px] text-stone-400">예시</span>
                )}
              </div>
              <p className="mt-2 text-sm leading-relaxed">{o.text}</p>
              <button
                onClick={() => onLike(o.id)}
                className={`mt-2 text-xs ${likes[o.id] ? "font-bold text-stone-900" : "text-stone-400"}`}
              >
                공감 {o.likes}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
