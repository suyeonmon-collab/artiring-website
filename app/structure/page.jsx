import PreReservationForm from '@/components/structure/PreReservationForm';

export const metadata = {
  title: '베타 아트 신청',
  description: '뮤모 베타 아트 오픈 소식을 가장 먼저 받아보세요.',
};

export default function StructurePage() {
  return (
    <div className="mm-page">
      <section id="preregister" className="mm-sub-hero mm-sub-hero--center mm-prereg">
        <div className="mm-wrap">
          <p className="mm-hand mm-sub-hero__kicker">2027년 1월 오픈 준비 중</p>
          <h1 className="mm-sub-hero__title">
            뮤모 <span className="mm-mark-red">베타 아트 신청</span>
          </h1>
          <p className="mm-sub-hero__lead">오픈 소식을 가장 먼저 받아보세요. 베타 아트에서는 작가와 작품을 먼저 만나고, 카드 수집은 정식 출시에서 열립니다.</p>
          <div className="mm-prereg__cards" aria-hidden="true">
            <span style={{ '--img': 'url(/images/mumo/card-mackerel.jpg)' }}></span>
            <span style={{ '--img': 'url(/images/mumo/card-golden-cheese.jpg)' }}></span>
            <span style={{ '--img': 'url(/images/mumo/card-moonlight-black.jpg)' }}></span>
          </div>
          <div className="mm-form-card">
            <PreReservationForm />
          </div>
        </div>
      </section>
    </div>
  );
}
