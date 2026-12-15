// 띵킹 로고 "T~ing": 굵은 T에서 물결을 타고 가벼운 ing로 흘러간다.
export default function Logo({ height = 28 }: { height?: number }) {
  const s = height / 28;
  return (
    <span className="inline-flex items-end text-[#3e5248]" aria-label="띵킹 T~ing" style={{ height }}>
      <span className="font-extrabold leading-none" style={{ fontSize: 30 * s, letterSpacing: "-0.02em" }}>
        T
      </span>
      <svg
        width={40 * s}
        height={16 * s}
        viewBox="0 0 40 16"
        aria-hidden
        style={{ margin: `0 ${2 * s}px ${7 * s}px ${2 * s}px` }}
      >
        <path
          d="M2 8 C6 2 10 2 14 8 C18 14 22 14 26 8 C30 2 34 2 38 8"
          fill="none"
          stroke="#9fb0a6"
          strokeWidth={3}
          strokeLinecap="round"
        />
      </svg>
      <span className="font-medium leading-none" style={{ fontSize: 26 * s, letterSpacing: "-0.04em" }}>
        ing
      </span>
    </span>
  );
}
