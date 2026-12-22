import Link from "next/link";

export const metadata = { title: "이용약관 - 띵킹" };

export default function Terms() {
  return (
    <main className="px-5 pb-16 pt-6 text-sm leading-relaxed text-stone-700">
      <Link href="/" className="text-stone-500">
        ← 띵킹
      </Link>
      <h1 className="mt-5 text-xl font-extrabold text-stone-900">이용약관</h1>
      <p className="mt-1 text-xs text-stone-400">시행일: 2026년 12월 22일</p>

      <h2 className="mt-6 font-bold text-stone-900">1. 띵킹은 이런 곳입니다</h2>
      <p className="mt-1">
        하나의 질문에 답하고, AI와 다른 사람들의 생각을 나누는 앱입니다. 생각이 다른 것은 괜찮지만, 사람을 공격하는 것은 안 됩니다.
      </p>

      <h2 className="mt-6 font-bold text-stone-900">2. 올릴 수 없는 글</h2>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        <li>욕설, 괴롭힘, 협박, 다른 사람을 깎아내리는 글</li>
        <li>성별, 인종, 종교, 장애, 지역, 성적 지향 등을 이유로 한 혐오와 차별</li>
        <li>성적인 글, 특히 아동과 청소년을 성적으로 다루는 모든 글</li>
        <li>폭력, 자해, 범죄를 부추기는 글</li>
        <li>자신이나 다른 사람의 개인정보, 다른 사람인 척하는 글</li>
        <li>광고, 도배, 거짓임을 알면서 퍼뜨리는 정보</li>
      </ul>

      <h2 className="mt-6 font-bold text-stone-900">3. 신고와 차단</h2>
      <p className="mt-1">
        의견 옆의 ⋯ 버튼으로 의견을 신고하거나 글쓴이를 차단할 수 있습니다. 신고하거나 차단한 글은 나에게 바로 보이지 않습니다.
        서로 다른 3명이 신고한 의견은 모두에게서 숨겨집니다. 운영자는 약관에 어긋나는 글을 숨기거나 지울 수 있습니다.
      </p>

      <h2 className="mt-6 font-bold text-stone-900">4. 내가 쓴 글</h2>
      <p className="mt-1">
        글에 대한 권리와 책임은 글을 쓴 사람에게 있습니다. 띵킹은 앱 안에서 보여 주기 위해서만 글을 사용합니다. 내 글은 언제든지 지울 수 있습니다.
      </p>

      <h2 className="mt-6 font-bold text-stone-900">5. AI의 글</h2>
      <p className="mt-1">
        질문과 AI의 생각은 AI가 쓴 글이며, 틀릴 수 있습니다. 중요한 결정은 이 글만 보고 내리지 마세요.
      </p>

      <h2 className="mt-6 font-bold text-stone-900">6. 문의</h2>
      <p className="mt-1">문의는 플레이스토어 앱 페이지의 개발자 연락처로 보내 주세요.</p>
    </main>
  );
}
