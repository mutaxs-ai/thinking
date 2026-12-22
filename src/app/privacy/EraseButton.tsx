"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";

const text = {
  idle: "내 기록 모두 지우기",
  armed: "한 번 더 누르면 모두 지워져요",
  busy: "지우는 중이에요",
  done: "모두 지웠어요",
  failed: "지우지 못했어요. 다시 눌러 주세요",
};

/** 서버와 이 기기에 남은 내 기록을 지운다. 실수로 누르지 않게 두 번 눌러야 한다. */
export default function EraseButton() {
  const { eraseAll } = useStore();
  const [step, setStep] = useState<keyof typeof text>("idle");
  const press = async () => {
    if (step === "idle") return setStep("armed");
    setStep("busy");
    try {
      await eraseAll();
      setStep("done");
    } catch {
      setStep("failed");
    }
  };
  return (
    <button
      onClick={press}
      disabled={step === "busy" || step === "done"}
      className={`cute mt-3 rounded-full px-5 py-2.5 text-[15px] transition-colors ${
        step === "armed" ? "bg-con text-white" : "bg-card text-ink-2"
      }`}
    >
      {text[step]}
    </button>
  );
}
