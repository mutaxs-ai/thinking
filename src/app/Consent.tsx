"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Mascot } from "./ui";

/** 투표와 의견을 서버로 보내기 전에 한 번 묻는다. 동의하기 전에는 아무것도 보내지 않는다. */
export default function Consent({ topicId }: { topicId?: string }) {
  const { state, shared, agree, agreeLater } = useStore();
  const open = shared.status === "on" && !state.deviceKey && !shared.consentLater;
  if (!open) return null;
  const hasRecords = Object.keys(state.votes).length > 0;

  return (
    <div className="consent-dim fixed inset-0 z-40 flex items-end justify-center bg-black/30">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="consent-title"
        className="consent-sheet w-full max-w-md rounded-t-[30px] bg-white px-6 pb-[max(env(safe-area-inset-bottom),24px)] pt-6 text-center"
      >
        <Mascot size={64} mood="happy" className="bob mx-auto" />
        <h2 id="consent-title" className="cute mt-2 text-[24px]">
          이제 모두의 생각이 모여요!
        </h2>
        <p className="mt-3 text-[15px] leading-[1.65] text-ink-2">
          투표와 의견, 닉네임이 서버에 저장되고, 의견은 다른 사람들에게도 보여요.
          {hasRecords && " 지금까지 이 기기에 남긴 답과 의견도 함께 올라가요."}
        </p>
        <p className="mt-2 text-[14px] leading-[1.6] text-mute">욕설, 혐오, 개인정보가 담긴 글은 올릴 수 없어요.</p>
        <button
          onClick={() => agree(topicId)}
          className="cute mt-5 w-full rounded-full bg-pro py-4 text-[18px] text-white transition active:scale-[0.98]"
        >
          동의하고 함께하기
        </button>
        <button onClick={agreeLater} className="mt-1 px-4 py-3 text-[14px] font-semibold text-mute">
          나중에 할게요
        </button>
        <p className="text-[12px] text-faint">
          <Link href="/terms" className="underline underline-offset-2">
            이용약관
          </Link>
          {" · "}
          <Link href="/privacy" className="underline underline-offset-2">
            개인정보처리방침
          </Link>
        </p>
      </div>
    </div>
  );
}
