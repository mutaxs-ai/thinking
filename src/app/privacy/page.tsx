import Link from "next/link";
import EraseButton from "./EraseButton";

export const metadata = { title: "개인정보처리방침 - 띵킹" };

export default function Privacy() {
  return (
    <main className="px-5 pb-16 pt-6 text-sm leading-relaxed text-stone-700">
      <Link href="/" className="text-stone-500">
        ← 띵킹
      </Link>
      <h1 className="mt-5 text-xl font-extrabold text-stone-900">개인정보처리방침</h1>
      <p className="mt-1 text-xs text-stone-400">시행일: 2026년 12월 22일</p>

      <h2 className="mt-6 font-bold text-stone-900">1. 모으는 정보</h2>
      <p className="mt-1">
        띵킹은 투표한 쪽(긍정/부정), 직접 쓴 의견, 직접 정한 닉네임, 공감 기록만 저장합니다.
        이름, 전화번호, 이메일, 위치 정보는 모으지 않습니다.
        같은 사람이 두 번 투표하는 일을 막고 내 의견을 구분하기 위해, 기기마다 무작위로 만든 번호를 암호화(해시)해 함께 저장합니다.
        의견을 신고하거나 글쓴이를 차단하면 그 기록도 저장합니다.
      </p>

      <h2 className="mt-6 font-bold text-stone-900">2. 저장 위치</h2>
      <p className="mt-1">
        앱에서 안내에 동의하면 위 정보가 인터넷을 통해 서버로 전송되어 저장됩니다. 동의하기 전에는 사용자의 기기에만 저장됩니다.
        저장과 앱 운영은 미국 회사인 Neon(데이터베이스, 싱가포르에 저장)과 Vercel(앱 서버)에 맡깁니다.
        두 회사는 앱을 운영하는 데 필요한 범위에서만 정보를 처리하며, 접속 과정에서 IP 주소가 Vercel에 전달됩니다.
      </p>
      <p className="mt-1">
        의견과 닉네임은 그 질문에 답한 다른 사용자에게 공개됩니다. 투표는 전체 숫자로만 보이고, 누가 어느 쪽에 투표했는지는 의견을 쓴 경우에만 의견 옆에 표시됩니다.
      </p>

      <h2 className="mt-6 font-bold text-stone-900">3. 보관 기간과 삭제</h2>
      <p className="mt-1">
        정보는 사용자가 지우거나 서비스가 끝날 때까지 보관합니다. 내 의견은 의견 옆의 ⋯ 버튼으로 하나씩 지울 수 있고, 아래 버튼을 누르면 투표, 의견, 공감, 닉네임이 서버와 이 기기에서 모두 지워집니다.
        앱만 삭제하면 서버에 저장된 기록은 남으므로, 앱을 삭제하기 전에 아래 버튼을 눌러 주세요.
      </p>
      <EraseButton />

      <h2 className="mt-6 font-bold text-stone-900">4. 날씨 정보</h2>
      <p className="mt-1">
        홈 화면 배경에 서울의 현재 날씨를 보여 주기 위해 무료 날씨 서비스 Open-Meteo에 서울 날씨를 요청합니다.
        사용자의 위치는 묻지 않으며, 이 과정에서 보내는 개인정보는 없습니다(인터넷 접속에 필요한 IP 주소만 전달됩니다).
      </p>

      <h2 className="mt-6 font-bold text-stone-900">5. 제3자 제공</h2>
      <p className="mt-1">모은 정보를 다른 회사나 사람에게 팔거나 넘기지 않습니다.</p>

      <h2 className="mt-6 font-bold text-stone-900">6. AI 의견</h2>
      <p className="mt-1">
        주제와 AI 의견은 AI가 미리 작성한 글입니다. 사용자의 투표나 의견은 AI 의견을 만드는 데 쓰이지 않습니다.
      </p>

      <h2 className="mt-6 font-bold text-stone-900">7. 바뀌는 경우</h2>
      <p className="mt-1">
        모으는 정보나 저장하는 방법이 바뀌면 이 방침을 고치고 앱 안에서 알립니다.
      </p>

      <h2 className="mt-6 font-bold text-stone-900">8. 문의</h2>
      <p className="mt-1">문의는 플레이스토어 앱 페이지의 개발자 연락처로 보내 주세요.</p>
    </main>
  );
}
