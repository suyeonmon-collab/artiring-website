import Link from 'next/link';

export default function FinalCta() {
  return (
    <section className="mm-final" aria-labelledby="fn-title">
      <div className="mm-final__cards" aria-hidden="true">
        <span style={{ '--img': 'url(/images/mumo/card-mackerel.jpg)' }}></span><span style={{ '--img': 'url(/images/mumo/card-golden-cheese.jpg)' }}></span><span style={{ '--img': 'url(/images/mumo/card-pure-white.jpg)' }}></span><span style={{ '--img': 'url(/images/mumo/card-starlight-calico.jpg)' }}></span>
      </div>
      <div className="mm-wrap">
        <p className="mm-hand mm-reveal" style={{ color: 'var(--mm-color-on-red)' }}>2027년 1월 베타 아트</p>
        <h2 className="mm-display mm-final__title mm-reveal" id="fn-title">작품부터 먼저 만나요</h2>
        <p className="mm-final__lead mm-reveal">베타 아트 신청을 해 두시면 오픈 소식을 가장 먼저 알려 드릴게요. 카드 수집은 정식 출시에서 열립니다.</p>
        <div className="mm-hero__cta mm-reveal">
          <Link className="mm-btn" href="/structure#preregister">베타 아트 신청하기</Link>
          <span className="mm-btn" aria-disabled="true" role="link" title="베타 준비 중">App Store · 베타 준비 중</span>
          <span className="mm-btn" aria-disabled="true" role="link" title="베타 준비 중">Google Play · 베타 준비 중</span>
        </div>
      </div>
    </section>
  );
}
