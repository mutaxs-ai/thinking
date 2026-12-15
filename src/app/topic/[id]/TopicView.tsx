"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import type { Side, Topic } from "@/lib/topics";
import { categoryTintLight, categoryVars, label } from "@/lib/theme";
import { useStore } from "@/lib/store";
import { CategoryTag, Chevron, Mark, Mascot, SplitResult, VoteButtons, VoteRevealBanner, TimeLeft, useNow, type Reveal } from "../../ui";

export default function TopicView({ topic }: { topic: Topic }) {
  const { state, vote, setNickname, addOpinion, toggleLike } = useStore();
  const now = useNow();
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const closeReveal = useCallback(() => setReveal(null), []);
  const myVote = state.votes[topic.id];

  const pro = topic.baseVotes.pro + (myVote === "pro" ? 1 : 0);
  const con = topic.baseVotes.con + (myVote === "con" ? 1 : 0);
  const total = pro + con;
  const opinions = [...(state.opinions[topic.id] ?? []), ...topic.opinions];

  return (
    <main className={myVote ? "pb-40" : "pb-16"}>
      {/* 위쪽 막대: 스크롤해도 뒤로 갈 수 있게 */}
      <nav className="sticky top-0 z-20 flex h-12 items-center bg-white/85 px-3 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <Link href="/" className="cute flex items-center gap-0.5 px-2 py-2 text-[17px] text-pro">
          <Chevron dir="left" size={18} />
          오늘의 질문
        </Link>
      </nav>

      <header className="mx-3 mb-6 rounded-[30px] px-5 pb-7 pt-5" style={{ background: categoryTintLight[topic.category], ...categoryVars(topic.category) }}
      >
        <div className="flex items-center justify-between">
          <CategoryTag category={topic.category} />
          {now && <TimeLeft topic={topic} now={now} />}
        </div>
        <h1 className="cute mt-4 text-[30px] leading-[1.3] text-[var(--c-strong)]">{topic.title}</h1>
        <p className="mt-4 text-[16px] leading-[1.7] text-[var(--c-body)]">{topic.description}</p>
      </header>

      <div className="px-5">
        {!myVote ? (
          <section className="rounded-[30px] bg-white p-5 pb-6 shadow-[0_12px_30px_-14px_rgba(60,90,70,0.35)]">
            <div className="mb-5 flex flex-col items-center">
              <Mascot size={58} mood="think" className="bob" />
              <p className="cute mt-1 text-[21px]">당신의 생각은?</p>
            </div>
            <VoteButtons
              onVote={(s) => {
                vote(topic.id, s);
                setReveal({ me: s, ai: topic.ai.side, key: Date.now() });
              }}
              size="lg"
            />
            <p className="mt-4 text-center text-[13px] leading-relaxed text-mute">
              답하면 결과와 AI의 생각, 다른 사람들의 의견이 열려요
            </p>
          </section>
        ) : (
          <div className="space-y-8">
            <section>
              <SplitResult pro={pro} con={con} me={myVote} ai={topic.ai.side} big />
              <p className="mt-3 text-center text-[13px] text-mute">
                {total <= 1 ? "아직 나 혼자 답했어요. 첫 번째 생각이에요." : `${total.toLocaleString()}명 참여`}
              </p>
            </section>

            <AiCard topic={topic} myVote={myVote} />

            {opinions.length === 0 ? (
              <FirstOpinionPrompt
                side={myVote}
                sameAsAi={myVote === topic.ai.side}
                onStart={(starter) => {
                  setDraft(starter);
                  inputRef.current?.focus();
                }}
              />
            ) : (
              <OpinionList opinions={opinions} likes={state.likes} onLike={toggleLike} />
            )}
          </div>
        )}
      </div>

      <VoteRevealBanner reveal={reveal} onDone={closeReveal} />

      {myVote && (
        <Composer
          side={myVote}
          nickname={state.nickname}
          onNickname={setNickname}
          onSubmit={(text) => addOpinion(topic.id, text)}
          text={draft}
          setText={setDraft}
          inputRef={inputRef}
        />
      )}
    </main>
  );
}

/** AI의 목소리는 화면에서 가장 진한 카드 하나로만 나온다. 사람들 의견(밝은 색)과 한눈에 구분된다. */
function AiCard({ topic, myVote }: { topic: Topic; myVote: Side }) {
  const ai = topic.ai;
  const same = myVote === ai.side;

  return (
    <section className="reveal rounded-[30px] bg-ai p-6 text-white">
      <div className="flex items-center gap-3">
        <span className="cute flex h-10 w-10 items-center justify-center rounded-full bg-white text-[15px] text-ai">AI</span>
        <div>
          <p className="text-[13px] font-medium text-white/60">AI의 생각</p>
          <p className="text-[13px] font-semibold text-white/90">
            {same ? "🤝 당신과 같은 생각이에요" : "⚡ 당신과 다른 생각이에요"}
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2.5">
        <Mark side={ai.side} size={26} stroke={2.6} />
        <span className="cute text-[32px]">{label(ai.side)}</span>
      </div>

      {/* 확신 정도: 50%면 반반, 100%면 완전히 확신 */}
      <div className="mt-4">
        <div className="flex justify-between text-[12px] font-medium text-white/60">
          <span>확신</span>
          <span className="text-white">{ai.confidence}%</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/12">
          <div className={`h-full rounded-full ${ai.side === "pro" ? "bg-pro-ball" : "bg-con-ball"}`} style={{ width: `${ai.confidence}%` }} />
        </div>
      </div>

      <ol className="mt-6 space-y-3.5">
        {ai.reasons.map((r, i) => (
          <li key={r} className="flex gap-3 text-[15px] leading-[1.6] text-white/92">
            <span className="mt-[3px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/12 text-[11px] font-bold">
              {i + 1}
            </span>
            <span>{r}</span>
          </li>
        ))}
      </ol>

      <div className="mt-6 border-t border-white/12 pt-4">
        <p className="text-[12px] font-semibold text-white/50">AI가 놓쳤을지 모르는 것</p>
        <p className="mt-1 text-[14px] leading-[1.6] text-white/75">{ai.humanAngle}</p>
      </div>
    </section>
  );
}

/** 화면 아래에 붙어 있는 의견 입력창 (메신저처럼) */
function Composer({
  side,
  nickname,
  onNickname,
  onSubmit,
  text,
  setText,
  inputRef,
}: {
  side: Side;
  nickname: string;
  onNickname: (n: string) => void;
  onSubmit: (text: string) => void;
  text: string;
  setText: (t: string) => void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}) {
  const [editName, setEditName] = useState(false);
  const [sent, setSent] = useState(false);
  const max = 200;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30">
      <div className="mx-auto max-w-md border-t border-line bg-white/92 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-2.5 backdrop-blur-xl">
        <div className="mb-2 flex items-center gap-1.5 px-1 text-[12px] text-mute">
          {editName ? (
            <input
              autoFocus
              value={nickname}
              onChange={(e) => onNickname(e.target.value.slice(0, 12))}
              onBlur={() => {
                onNickname(nickname.trim());
                setEditName(false);
              }}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              placeholder="닉네임 (12자까지)"
              className="w-40 rounded-full bg-card px-3 py-1 text-[12px] text-ink outline-none"
            />
          ) : (
            <>
              <span className="flex items-center gap-1 font-semibold text-pro">
                <Mark side={side} size={11} /> {label(side)}
              </span>
              <span>· {nickname ? `‘${nickname}’ 이름으로` : "익명으로"} 올라가요</span>
              <button onClick={() => setEditName(true)} className="ml-1 font-semibold text-ink-2 underline underline-offset-2">
                {nickname ? "닉네임 바꾸기" : "닉네임 정하기"}
              </button>
            </>
          )}
          {sent && !editName && <span className="ml-auto font-semibold text-pro">올라갔어요</span>}
        </div>
        <form
          className="flex items-end gap-2"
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
            ref={inputRef}
            value={text}
            onChange={(e) => {
              setText(e.target.value.slice(0, max));
              setSent(false);
            }}
            rows={1}
            placeholder="왜 그렇게 생각했나요?"
            className="max-h-28 min-h-[44px] flex-1 resize-none rounded-[22px] bg-card px-4 py-[11px] text-[16px] leading-[1.4] outline-none [field-sizing:content] placeholder:text-faint"
          />
          <button
            disabled={!text.trim()}
            aria-label="올리기"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pro text-white transition active:scale-95 disabled:bg-[#cfe0d4]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
              <path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}

/** 아직 의견이 하나도 없을 때: 첫 의견을 쉽게 시작하도록 짧은 질문과 시작 문장을 보여 준다 */
function FirstOpinionPrompt({
  side,
  sameAsAi,
  onStart,
}: {
  side: Side;
  sameAsAi: boolean;
  onStart: (starter: string) => void;
}) {
  const starters = [
    "제 경험으로는 ",
    "가장 중요한 건 ",
    sameAsAi ? "AI와 같은 쪽이지만 이유는 조금 달라요. " : "AI와 다르게 생각한 이유는 ",
  ];
  return (
    <section className="reveal rounded-[30px] border-2 border-dashed border-[#cfe0d4] px-6 py-7 text-center">
      <Mascot size={52} mood="happy" className="mx-auto" />
      <p className="mt-1 text-[13px] font-semibold text-mute">아직 아무도 의견을 남기지 않았어요</p>
      <p className="cute mt-2 text-[23px] leading-[1.35]">
        왜 {label(side)}을 골랐나요?
      </p>
      <p className="mt-2 text-[14px] leading-relaxed text-mute">
        첫 의견을 남겨 보세요. 한 줄이면 충분해요.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {starters.map((t) => (
          <button
            key={t}
            onClick={() => onStart(t)}
            className="cute rounded-full bg-card px-4 py-2.5 text-[15px] text-ink-2 transition active:scale-95 active:bg-pro-soft"
          >
            {t.trim().replace(/\.$/, "")}…
          </button>
        ))}
      </div>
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

  const count = (f: Filter) => opinions.filter((o) => f === "all" || o.side === f).length;

  const list = useMemo(() => {
    const withLikes = opinions.map((o) => ({ ...o, likes: o.likes + (likes[o.id] ? 1 : 0) }));
    return withLikes
      .filter((o) => filter === "all" || o.side === filter)
      .sort((a, b) =>
        sort === "likes" ? b.likes - a.likes : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [opinions, likes, filter, sort]);

  return (
    <section>
      <div className="flex items-end justify-between">
        <h2 className="cute text-[23px]">
          사람들의 생각 💬 <span className="text-mute">{opinions.length}</span>
        </h2>
        <button onClick={() => setSort(sort === "likes" ? "recent" : "likes")} className="pb-0.5 text-[13px] font-semibold text-mute">
          {sort === "likes" ? "공감순" : "최신순"} ⇅
        </button>
      </div>

      <div className="mt-3 flex gap-2">
        {(["all", "pro", "con"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-semibold transition ${
              filter === f ? (f === "con" ? "bg-con text-white" : "bg-pro text-white") : "bg-card text-ink-2"
            }`}
          >
            {f !== "all" && <Mark side={f} size={11} />}
            {f === "all" ? "전체" : label(f)}
            <span className={filter === f ? "text-white/60" : "text-faint"}>{count(f)}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="py-12 text-center text-[15px] leading-relaxed text-mute">
          아직 의견이 없어요.
          <br />
          아래에서 첫 생각을 남겨 주세요.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {list.map((o) => {
            const sample = !o.id.startsWith("me-");
            const liked = !!likes[o.id];
            return (
              <li key={o.id} className="flex gap-3 py-4">
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    o.side === "pro" ? "bg-pro-ball text-white" : "bg-con-ball text-white"
                  }`}
                >
                  <Mark side={o.side} size={13} stroke={2.6} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[13px]">
                    <span className="font-semibold">{o.author}</span>
                    <span className="text-faint">· {label(o.side)}</span>
                    {sample && <span className="text-faint">· 예시</span>}
                  </div>
                  <p className="mt-1 text-[16px] leading-[1.6]">{o.text}</p>
                  <button
                    onClick={() => onLike(o.id)}
                    className={`mt-2 flex items-center gap-1 text-[13px] font-semibold ${liked ? "text-pro" : "text-faint"}`}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden>
                      <path
                        d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
                        fill={liked ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                    </svg>
                    공감 {o.likes}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
