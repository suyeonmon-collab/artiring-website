const BETA_ART = ['작가와 작품 소개', '작가 스팟의 행사 일정·구매예약·쿠폰·이벤트', '페어 정보와 제작 꿀정보·후기'];
const OFFICIAL = ['여행지 GPS 인증', '작가 캐릭터 카드 수집', '지역별 도감과 완주 기록', '모은 카드로 자라는 뮤뮤월드'];

export default function BetaSplit() {
  return (
    <section className="mm-panel mm-statement" id="beta-art" aria-labelledby="bs-title">
      <div className="mm-wrap">
        <div className="mm-sec-head mm-sec-head--center">
          <p className="mm-hand mm-reveal">먼저 여는 것, 나중에 여는 것</p>
          <h2 className="mm-sec-title mm-reveal" id="bs-title"><span className="mm-nw">베타 아트에서는</span> <span className="mm-nw">작품부터 만나요</span></h2>
        </div>
        <div className="mm-grid mm-grid--2" style={{ textAlign: 'left' }}>
          {[['베타 아트에서 먼저', BETA_ART], ['정식 출시에서', OFFICIAL]].map(([title, items]) => (
            <div key={title} className="mm-card mm-card--lg mm-reveal">
              <h3 className="mm-card__title mm-card__title--big">{title}</h3>
              <ul className="mm-card__text" style={{ paddingLeft: '1.2em', listStyle: 'disc' }}>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mm-note">베타 아트에서 만난 작가와 작품이, 정식 출시에서는 여행지에서 모으는 카드로 이어집니다.</p>
      </div>
    </section>
  );
}
