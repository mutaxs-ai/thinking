"use client";

// 내 답과 의견은 먼저 이 기기에 저장하고, 이용약관에 동의한 뒤 서버로 보낸다.
// 인터넷이 끊기거나 서버가 응답하지 않으면 기기에 남겨 두었다가 다음에 다시 보낸다.
// 서버에 데이터베이스가 연결되어 있지 않으면(status "off") 기기에만 저장한다.

import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { Opinion, SharedOpinion, Side, Topic } from "./topics";

type State = {
  nickname: string;
  deviceKey: string; // 약관에 동의하면 생기는 이 기기만의 비밀 열쇠. 비어 있으면 아직 동의하지 않은 것
  votes: Record<string, Side>;
  sentVotes: Record<string, boolean>; // 서버에 저장된 투표
  opinions: Record<string, Opinion[]>; // 아직 서버로 보내지 못한 내 의견
  likes: Record<string, boolean>; // 예시 의견에 누른 공감 (서버 의견의 공감은 서버에 저장)
};

type Remote = {
  status: "unknown" | "off" | "on";
  totals: Record<string, { votes: number; opinions: number }>;
  results: Record<string, { side: Side; pro: number; con: number }>;
  opinions: Record<string, SharedOpinion[]>;
  consentLater: boolean; // 동의 안내를 "나중에"로 닫음 (앱을 다시 열면 또 묻는다)
};

const KEY = "thinking-app:v1";
const empty: State = { nickname: "", deviceKey: "", votes: {}, sentVotes: {}, opinions: {}, likes: {} };
const emptyRemote: Remote = { status: "unknown", totals: {}, results: {}, opinions: {}, consentLater: false };

let cache: State | null = null;
let remote: Remote = emptyRemote;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function read(): State {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...empty, ...JSON.parse(raw) } : empty;
    // 예전 버전에서 쓴 의견("me-시각")에 서버용 id를 붙인다
    const old = Object.values(cache!.opinions).some((l) => l.some((o) => o.id.startsWith("me-")));
    if (old) {
      cache = {
        ...cache!,
        opinions: Object.fromEntries(
          Object.entries(cache!.opinions).map(([t, l]) => [
            t,
            l.map((o) => (o.id.startsWith("me-") ? { ...o, id: crypto.randomUUID() } : o)),
          ]),
        ),
      };
      localStorage.setItem(KEY, JSON.stringify(cache));
    }
  } catch {
    cache ??= empty;
  }
  return cache!;
}

function write(patch: Partial<State>) {
  cache = { ...read(), ...patch };
  localStorage.setItem(KEY, JSON.stringify(cache));
  emit();
}

function setRemote(patch: Partial<Remote>) {
  remote = { ...remote, ...patch };
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

// ---------- 서버와 주고받기 ----------

async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const { deviceKey } = read();
  const res = await fetch(`/api/${path}`, {
    method,
    headers: { "content-type": "application/json", ...(deviceKey && { "x-device": deviceKey }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    const { error } = await res.json().catch(() => ({ error: "" }));
    if (error === "off") setRemote({ status: "off" });
    throw new Error(`${path}: ${res.status} ${error}`);
  }
  return res.json();
}

/** 기기에만 있는 투표와 의견을 서버로 보낸다 */
async function push() {
  const s = read();
  if (!s.deviceKey) return;
  const votes = Object.fromEntries(Object.entries(s.votes).filter(([id]) => !s.sentVotes[id]));
  if (Object.keys(votes).length) {
    const { saved } = await api<{ saved: string[] }>("votes", "POST", { votes });
    write({ sentVotes: { ...read().sentVotes, ...Object.fromEntries(saved.map((id) => [id, true])) } });
  }
  for (const [topicId, list] of Object.entries(read().opinions)) {
    // 오래된 의견부터 보내야 순서가 유지된다
    for (const o of [...list].reverse()) {
      try {
        const { opinion } = await api<{ opinion: SharedOpinion }>("opinions", "POST", {
          id: o.id,
          topicId,
          text: o.text,
          author: o.author,
        });
        setRemote({
          opinions: {
            ...remote.opinions,
            [topicId]: [opinion, ...(remote.opinions[topicId] ?? []).filter((x) => x.id !== o.id)],
          },
        });
        dropPending(topicId, o.id);
      } catch (e) {
        console.warn(e); // 이 의견은 기기에 남고 다음에 다시 보낸다
      }
    }
  }
}

function dropPending(topicId: string, id: string) {
  const all = read().opinions;
  write({ opinions: { ...all, [topicId]: (all[topicId] ?? []).filter((o) => o.id !== id) } });
}

async function pull(topicId?: string) {
  const summary = await api<Pick<Remote, "totals" | "results">>("summary");
  setRemote({ status: "on", ...summary });
  if (topicId && summary.results[topicId]) {
    const { opinions } = await api<{ opinions: SharedOpinion[] }>(`topics/${topicId}`);
    setRemote({ opinions: { ...remote.opinions, [topicId]: opinions } });
  }
}

// 한 번에 하나씩 차례로 실행해서, 늦게 온 옛 응답이 새 내용을 덮어쓰지 않게 한다
let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const next = queue.then(job);
  queue = next.catch((e) => console.warn(e));
  return next;
}

/** 보낼 것을 보내고 최신 내용을 받아 온다. 실패하면 조용히 두었다가 다음에 다시 한다. */
function sync(topicId?: string) {
  enqueue(async () => {
    // 보내기가 실패해도 다른 사람들의 최신 내용은 받아 온다
    await push().catch((e) => console.warn(e));
    await pull(topicId);
  }).catch(() => {});
}

/** 화면을 열 때와 앱으로 돌아올 때 최신 내용으로 맞춘다 */
export function useSync(topicId?: string) {
  useEffect(() => {
    sync(topicId);
    const onVisible = () => document.visibilityState === "visible" && sync(topicId);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onVisible);
    };
  }, [topicId]);
}

function patchOpinion(topicId: string, id: string, fn: (o: SharedOpinion) => SharedOpinion | null) {
  const list = (remote.opinions[topicId] ?? []).flatMap((o) => (o.id === id ? (fn(o) ?? []) : o));
  setRemote({ opinions: { ...remote.opinions, [topicId]: list } });
}

/** 화면을 먼저 바꾸고 서버에 보낸 다음, 성공하든 실패하든 서버 내용으로 다시 맞춘다 */
function change(topicId: string, path: string, method: string, body?: unknown) {
  enqueue(() => api(path, method, body)).catch(() => {});
  sync(topicId);
}

// ---------- 화면에서 쓰는 것 ----------

/** 이 주제의 긍정/부정 수. 서버 결과가 오기 전에는 내 답만 센다. */
export function tally(topic: Topic, myVote: Side | undefined, r: Remote) {
  const saved = r.results[topic.id];
  if (saved) return { pro: topic.baseVotes.pro + saved.pro, con: topic.baseVotes.con + saved.con };
  return {
    pro: topic.baseVotes.pro + (myVote === "pro" ? 1 : 0),
    con: topic.baseVotes.con + (myVote === "con" ? 1 : 0),
  };
}

/** 참여한 사람 수와 의견 수 */
export function joined(topic: Topic, r: Remote) {
  const t = r.totals[topic.id];
  return {
    votes: topic.baseVotes.pro + topic.baseVotes.con + (t?.votes ?? 0),
    opinions: topic.opinions.length + (t?.opinions ?? 0),
  };
}

export function useStore() {
  const state = useSyncExternalStore(subscribe, read, () => empty);
  const shared = useSyncExternalStore(
    subscribe,
    () => remote,
    () => emptyRemote,
  );

  const vote = useCallback((topicId: string, side: Side) => {
    const s = read();
    if (s.votes[topicId]) return;
    write({ votes: { ...s.votes, [topicId]: side } });
    sync(topicId);
  }, []);

  const setNickname = useCallback((nickname: string) => {
    write({ nickname });
    // 휴대폰이 저장 공간을 정리할 때 닉네임·기록이 지워지지 않게 '오래 보관'을 요청한다
    navigator.storage?.persist?.().catch(() => {});
  }, []);

  const agree = useCallback((topicId?: string) => {
    write({ deviceKey: read().deviceKey || crypto.randomUUID() });
    navigator.storage?.persist?.().catch(() => {});
    sync(topicId);
  }, []);

  const agreeLater = useCallback(() => setRemote({ consentLater: true }), []);

  const addOpinion = useCallback((topicId: string, text: string) => {
    const s = read();
    const side = s.votes[topicId];
    if (!side) return;
    const op: Opinion = {
      id: crypto.randomUUID(),
      author: s.nickname || "익명",
      side,
      text,
      likes: 0,
      createdAt: new Date().toISOString(),
    };
    write({ opinions: { ...s.opinions, [topicId]: [op, ...(s.opinions[topicId] ?? [])] } });
    // 아직 동의하지 않았다면 의견을 올리기 전에 동의 안내를 다시 보여 준다
    if (!s.deviceKey) setRemote({ consentLater: false });
    sync(topicId);
  }, []);

  const toggleLike = useCallback((topicId: string, id: string) => {
    const target = remote.opinions[topicId]?.find((o) => o.id === id);
    if (!target) {
      const s = read();
      write({ likes: { ...s.likes, [id]: !s.likes[id] } });
      return;
    }
    const liked = !target.liked;
    patchOpinion(topicId, id, (o) => ({ ...o, liked, likes: o.likes + (liked ? 1 : -1) }));
    change(topicId, `opinions/${id}`, "POST", { action: liked ? "like" : "unlike" });
  }, []);

  const removeOpinion = useCallback((topicId: string, id: string) => {
    // 보내는 중일 수도 있으니 기기와 서버 양쪽에서 지운다
    dropPending(topicId, id);
    patchOpinion(topicId, id, () => null);
    if (read().deviceKey) change(topicId, `opinions/${id}`, "DELETE");
  }, []);

  const flagOpinion = useCallback((topicId: string, id: string, action: "report" | "block") => {
    patchOpinion(topicId, id, () => null);
    change(topicId, `opinions/${id}`, "POST", { action });
  }, []);

  /** 서버와 이 기기에 남은 내 기록을 모두 지운다. 서버에서 지우지 못하면 기기 기록도 그대로 둔다. */
  const eraseAll = useCallback(
    () =>
      enqueue(async () => {
        if (read().deviceKey) await api("me", "DELETE");
        localStorage.removeItem(KEY);
        cache = empty;
        remote = { ...emptyRemote, status: remote.status };
        emit();
      }),
    [],
  );

  return { state, shared, vote, setNickname, agree, agreeLater, addOpinion, toggleLike, removeOpinion, flagOpinion, eraseAll };
}
