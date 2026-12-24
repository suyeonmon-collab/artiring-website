const FAQ = [
  { q: '베타 아트에서는 무엇을 할 수 있나요?', a: '2027년 1월 베타 아트에서는 작가와 작품 소개, 작가 스팟의 행사 일정·구매예약·쿠폰·이벤트, 페어 정보와 제작 꿀정보·후기를 먼저 엽니다. 작가와 작품을 만나는 경험부터 시작해요.' },
  { q: '카드는 언제 모을 수 있나요?', a: '여행지에서 GPS로 인증하고 작가 캐릭터 카드를 모으는 기능은 정식 출시에서 열립니다. 베타 아트 신청자에게 정식 출시 소식도 먼저 알려 드릴게요.' },
  { q: '출시는 언제인가요?', a: '베타 아트는 2027년 1월 오픈을 준비 중이에요. 정확한 날짜는 신청하신 분께 가장 먼저 알려 드릴게요.' },
  { q: '작가로 참여하려면 어떻게 하나요?', a: '작가 소개 페이지에서 캐릭터와 작품 이야기를 남겨 주세요. 선정되면 개별 연락드리고, 베타 아트 노출과 정식 출시 카드 스팟을 함께 정합니다.' },
];

export default function BetaFaq() {
  return (
    <section className="mm-section" id="faq" aria-labelledby="bf-title">
      <div className="mm-wrap mm-narrow">
        <div className="mm-sec-head mm-sec-head--center">
          <h2 className="mm-sec-title mm-reveal" id="bf-title">자주 묻는 질문</h2>
        </div>
        <div className="vs-faq">
          {FAQ.map((f) => (
            <div key={f.q} className="vs-faq__pair mm-reveal">
              <p className="vs-faq__q"><span aria-hidden="true">Q</span>{f.q}</p>
              <p className="vs-faq__a">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
