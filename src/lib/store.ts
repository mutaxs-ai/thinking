"use client";

// 지금은 내 브라우저에만 저장한다. 닉네임은 한 번 정하면 이 기기에서 계속 기억된다. 서버(데이터베이스)를 붙이면 이 파일만 바꾸면 된다.

import { useCallback, useSyncExternalStore } from "react";
import type { Opinion, Side } from "./topics";

type State = {
  nickname: string;
  votes: Record<string, Side>;
  opinions: Record<string, Opinion[]>;
  likes: Record<string, boolean>; // opinionId -> 내가 공감했는지
};

const KEY = "thinking-app:v1";
const empty: State = { nickname: "", votes: {}, opinions: {}, likes: {} };

let cache: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    cache = empty;
  }
  return cache!;
}

function write(next: State) {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore() {
  const state = useSyncExternalStore(subscribe, read, () => empty);

  const vote = useCallback((topicId: string, side: Side) => {
    const s = read();
    write({ ...s, votes: { ...s.votes, [topicId]: side } });
  }, []);

  const setNickname = useCallback((nickname: string) => {
    write({ ...read(), nickname });
    // 휴대폰이 저장 공간을 정리할 때 닉네임·기록이 지워지지 않게 '오래 보관'을 요청한다
    navigator.storage?.persist?.().catch(() => {});
  }, []);

  const addOpinion = useCallback((topicId: string, text: string) => {
    const s = read();
    const side = s.votes[topicId];
    if (!side) return;
    const op: Opinion = {
      id: `me-${Date.now()}`,
      author: s.nickname || "익명",
      side,
      text,
      likes: 0,
      createdAt: new Date().toISOString(),
    };
    write({
      ...s,
      opinions: { ...s.opinions, [topicId]: [op, ...(s.opinions[topicId] ?? [])] },
    });
  }, []);

  const toggleLike = useCallback((opinionId: string) => {
    const s = read();
    write({ ...s, likes: { ...s.likes, [opinionId]: !s.likes[opinionId] } });
  }, []);

  return { state, vote, setNickname, addOpinion, toggleLike };
}
