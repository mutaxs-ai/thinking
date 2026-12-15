import Logo from "./Logo";

// 앱을 열 때 잠깐 보이는 시작 화면: 띵킹 로고 + "AI와 우리들의 생각".
// 자바스크립트 없이 CSS 애니메이션만으로 1.8초 뒤 사라진다 (레이아웃은 앱을 처음 열 때만 그려지므로 화면 이동 때는 다시 안 나온다).
export default function Splash() {
  return (
    <div aria-hidden className="splash fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white">
      <div className="splash-in flex flex-col items-center">
        <Logo height={52} />
        <p className="mt-6 text-[17px] font-semibold tracking-[-0.02em] text-ink-2">AI와 우리들의 생각</p>
      </div>
      <p className="splash-in absolute bottom-[max(env(safe-area-inset-bottom),28px)] text-[12px] font-semibold tracking-[0.2em] text-faint">
        THINKING
      </p>
    </div>
  );
}
