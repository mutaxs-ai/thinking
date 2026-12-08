import Link from "next/link";

export const metadata = { title: "개인정보처리방침 - 띵킹" };

export default function Privacy() {
  return (
    <main className="px-5 pb-16 pt-6 text-sm leading-relaxed text-stone-700">
      <Link href="/" className="text-stone-500">
        ← 띵킹
      </Link>
      <h1 className="mt-5 text-xl font-extrabold text-stone-900">개인정보처리방침</h1>
      <p className="mt-1 text-xs text-stone-400">시행일: 2026년 12월 8일</p>

      <h2 className="mt-6 font-bold text-stone-900">1. 모으는 정보</h2>
      <p className="mt-1">
        띵킹은 투표한 쪽(긍정/부정), 직접 쓴 의견, 직접 정한 닉네임, 공감 기록만 저장합니다.
        이름, 전화번호, 이메일, 위치 정보는 모으지 않습니다.
      </p>

      <h2 className="mt-6 font-bold text-stone-900">2. 저장 위치</h2>
      <p className="mt-1">
        현재 버전에서는 이 정보가 사용자의 기기(브라우저 저장소)에만 저장되며 서버로 보내지지 않습니다.
        앱 데이터를 지우거나 앱을 삭제하면 함께 지워집니다.
      </p>

      <h2 className="mt-6 font-bold text-stone-900">3. 날씨 정보</h2>
      <p className="mt-1">
        홈 화면 배경에 서울의 현재 날씨를 보여 주기 위해 무료 날씨 서비스 Open-Meteo에 서울 날씨를 요청합니다.
        사용자의 위치는 묻지 않으며, 이 과정에서 보내는 개인정보는 없습니다(인터넷 접속에 필요한 IP 주소만 전달됩니다).
      </p>

      <h2 className="mt-6 font-bold text-stone-900">4. 제3자 제공</h2>
      <p className="mt-1">모은 정보를 다른 회사나 사람에게 팔거나 넘기지 않습니다.</p>

      <h2 className="mt-6 font-bold text-stone-900">5. AI 의견</h2>
      <p className="mt-1">
        주제와 AI 의견은 AI가 미리 작성한 글입니다. 사용자의 투표나 의견은 AI 의견을 만드는 데 쓰이지 않습니다.
      </p>

      <h2 className="mt-6 font-bold text-stone-900">6. 바뀌는 경우</h2>
      <p className="mt-1">
        모든 사람의 투표를 모으는 기능(서버 저장)이 추가되면 이 방침을 고치고 앱 안에서 알립니다.
      </p>

      <h2 className="mt-6 font-bold text-stone-900">7. 문의</h2>
      <p className="mt-1">문의는 플레이스토어 앱 페이지의 개발자 연락처로 보내 주세요.</p>
    </main>
  );
}
