// 앱을 열 때 보이는 시작 화면.
// 공이 콩콩 튀어 들어와 T를 세우고, 물결을 그리며 지나가 i의 점이 된다 → "AI와 우리들의 생각" → 1초 머묾 → 부드럽게 사라짐.
// 자바스크립트 없이 CSS 애니메이션만 쓴다. 레이아웃은 앱을 처음 열 때만 그려지므로 화면 이동 때는 다시 나오지 않는다.
// 타이밍은 globals.css 의 sp-* 키프레임 (전체 4.2초).
export default function Splash() {
  return (
    <div aria-hidden className="splash fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white">
      <svg viewBox="0 0 260 90" width="260" height="90" className="overflow-visible">
        <text x="14" y="70" fontSize="64" fontWeight="800" fill="#3e5248" className="sp-t" letterSpacing="-1">
          T
        </text>
        <path
          d="M62 46 C70 32 80 32 88 46 C96 60 106 60 114 46 C122 32 132 32 140 46"
          pathLength={1}
          fill="none"
          stroke="#9fb0a6"
          strokeWidth="6"
          strokeLinecap="round"
          className="sp-wave"
        />
        <text x="156" y="70" fontSize="56" fontWeight="500" fill="#3e5248" className="sp-ing" letterSpacing="-2">
          ıng
        </text>
        <g className="sp-bx">
          <g className="sp-by">
            <circle r="6.5" fill="#3e5248" className="sp-ball" />
          </g>
        </g>
      </svg>
      <p className="sp-tag mt-7 text-[17px] font-semibold tracking-[-0.02em] text-ink-2">AI와 우리들의 생각</p>
    </div>
  );
}
