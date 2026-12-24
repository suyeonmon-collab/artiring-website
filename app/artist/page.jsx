import Image from 'next/image';
import { MotionWrapper } from '@/components/common/MotionWrapper';
import FaqAccordion from '@/components/support/FaqAccordion';
import { getBetaAppSpotUrl } from '@/lib/siteUrl';
import { artistFaqCategories } from '@/lib/artist/faq';

export const metadata = {
  title: {
    absolute: '뮤모 베타 작가 모집 | 아티링',
  },
  description:
    '1월 베타 아트 출시. 지금 합류하는 작가님께 정식 출시 때 오픈 기념 메인 노출과 SS등급 우선 배정을 드려요. 전국 어디서나, 선별 없이 신청할 수 있어요.',
  alternates: {
    canonical: 'https://www.artiring.com/artist',
  },
  openGraph: {
    title: '뮤모 베타, 첫 작가님을 찾아요',
    description:
      '1월 베타 아트 출시. 지금 합류하는 작가님께 정식 출시 때 오픈 기념 메인 노출과 SS등급 우선 배정을 드려요. 전국 어디서나, 선별 없이 신청할 수 있어요.',
    url: 'https://www.artiring.com/artist',
    images: [
      {
        url: '/images/og/artist-og.png',
        width: 1731,
        height: 909,
        alt: '뮤모 베타 작가 모집',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '뮤모 베타, 첫 작가님을 찾아요',
    description:
      '1월 베타 아트 출시. 지금 합류하는 작가님께 정식 출시 때 오픈 기념 메인 노출과 SS등급 우선 배정을 드려요. 전국 어디서나, 선별 없이 신청할 수 있어요.',
  },
};

const BETA_PERKS = [
  {
    title: '오픈 기념 메인 노출',
    desc: '정식 오픈 때 앱 메인에 베타 작가님 캐릭터를 먼저 걸어드려요.',
    note: '처음 앱을 연 사람이 가장 먼저 만나는 캐릭터가 돼요',
  },
  {
    title: 'SS등급 우선 배정',
    desc: '뮤모 카드는 C부터 SS까지 등급이 있어요. 베타 작가님 캐릭터는 최상위 SS등급에 우선 배정해요. 이 혜택은 정식 출시 시점에 제공해요.',
    note: '가장 모으고 싶은 카드가, 작가님 캐릭터예요',
  },
];

const BETA_TIMELINE = [
  {
    step: '01',
    title: '신청',
    desc: '웹앱에서 카카오로 로그인해 신청해요. 선별 없이 모두 참여할 수 있어요',
  },
  {
    step: '02',
    title: '베타 전달',
    desc: '1월 베타 아트 출시와 함께 참여 안내를 이메일로 보내드려요',
  },
  {
    step: '03',
    title: '캐릭터·스팟 등록',
    desc: '캐릭터를 올리고 스팟을 지정해요. 페어 일정도 이때 입력해요',
  },
  {
    step: '04',
    title: '첫 공개',
    desc: '정식 출시 때 유저들과 만나요',
  },
];

const BENEFITS = [
  {
    title: '저작권 100% 보유',
    desc: '양도 없어요. 사용 허락만 받아요.',
    note: '이 그림은 여전히 작가님 거예요',
  },
  {
    title: '스팟 페이지 직접 운영',
    desc: '행사 일정·구매예약·쿠폰·이벤트를 스팟에서 직접 운영해요.',
    note: '찾아온 사람에게, 보여줄 게 생겨요',
  },
  {
    title: '새 기회 우선 제안',
    desc: '지자체 협업 등 새 기회가 생기면 먼저 제안드려요.',
    note: '다음 기회가 생기면, 가장 먼저 연락드려요',
  },
];

const COMPARE = [
  {
    title: '방문객 규모',
    desc: '지난 행사 뒤 공개된 방문객 수를 순위로 모았어요. 출처도 함께 보여요.',
    src: '/images/screenshots/fair-ranking.jpg',
  },
  {
    title: '신청 혜택',
    desc: '얼리·다중신청·첫 참가 할인을 마감 D-day와 함께 모아 봐요.',
    src: '/images/screenshots/fair-benefits.jpg',
  },
  {
    title: '부스 규격·가격',
    desc: '신청 기간, 모집 상태, 규격별 가격을 보고 신청 페이지로 바로 넘어가요.',
    src: '/images/screenshots/fair-booth-price.jpg',
  },
];

const FAIR_FLOW = [
  {
    phase: '준비',
    title: '내 일정에 행사 추가',
    desc: '행사를 고르면 기간과 장소가 자동으로 들어와요. 부스번호는 나중에 적어도 돼요.',
    src: '/images/screenshots/flow-schedule.jpg',
  },
  {
    phase: '준비',
    title: '내 행사 한곳에서',
    desc: '디데이, 부스번호, 이 행사에 올린 구매예약·쿠폰·이벤트를 모아 봐요.',
    src: '/images/screenshots/flow-my-fair.jpg',
  },
  {
    phase: '홍보',
    title: '내 스팟에 안내',
    desc: '참여 예정 행사와 부스번호가 보이고, 공지를 바로 고칠 수 있어요.',
    src: '/images/screenshots/flow-spot.jpg',
  },
  {
    phase: '홍보',
    title: '구매예약·쿠폰·이벤트',
    desc: '행사에 연결해서 올려요. 결제는 작가가 직접 받고 수수료는 없어요.',
    src: '/images/screenshots/flow-coupon.jpg',
  },
];

export default function ArtistPage() {
  return (
    <div className="mm-page">
      {/* 1. Hero */}
      <section className="mm-sub-hero">
        <div className="mm-wrap mm-sub-hero__grid">
          <MotionWrapper animate={{ opacity: 1, y: 0 }}>
            <p className="mm-hand mm-sub-hero__kicker">베타 작가 모집</p>
            <h1 className="mm-sub-hero__title">
              뮤모 베타, <span className="mm-nw">첫 작가님을</span> <span className="mm-mark-red">찾아요</span>
            </h1>
            <p className="mm-sub-hero__lead">그림은 계속 쌓이는데, 찾아오는 사람은 그대로인가요?</p>
            <p className="mm-sub-hero__lead">1월 베타 아트 출시부터 함께할 작가님께만 드리는 혜택이 있어요.</p>
            <div className="mm-badges">
              <span className="mm-badge">오픈 기념 메인 노출</span>
              <span className="mm-badge mm-badge--red">정식 출시 때 SS등급 우선 배정</span>
            </div>
            <div className="mm-hero__cta">
              <a href={getBetaAppSpotUrl()} className="mm-btn mm-btn--red">
                작가로 체험해보기
              </a>
              <a href="#fair-flow" className="mm-btn">
                어떻게 함께하나요
              </a>
              <a href="#fair-compare" className="mm-btn">
                페어 비교 보기
              </a>
            </div>
          </MotionWrapper>

          <MotionWrapper animate={{ opacity: 1, y: 0 }}>
            <div className="mm-phone-fan">
              <div className="mm-phone">
                <Image src="/images/screenshots/flow-spot.jpg" alt="뮤모 베타 작가 스팟 화면" fill sizes="240px" priority />
              </div>
              <div className="mm-phone" aria-hidden="true">
                <Image src="/images/screenshots/flow-my-fair.jpg" alt="" fill sizes="240px" />
              </div>
              <div className="mm-phone" aria-hidden="true">
                <Image src="/images/screenshots/fair-ranking.jpg" alt="" fill sizes="240px" />
              </div>
            </div>
          </MotionWrapper>
        </div>
      </section>

      {/* 2. 공감 → 해결 */}
      <section className="mm-box">
        <div className="mm-wrap">
          <MotionWrapper className="mm-split" whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="mm-round">
              <Image
                src="/images/screenshots/empathy-1.png"
                alt="비 오는 날 바위 밑에서 스케치북을 안고 있는 고양이 캐릭터"
                fill
                sizes="320px"
              />
            </div>
            <div className="mm-split__text">
              <p>
                포트폴리오는 늘어나는데 조회수는 그대로고, 페어 부스는 3일 내내 서 있어도 지나가는 사람이 대부분이죠.
              </p>
              <p>SNS에 올려도 알고리즘이 한 번 훑고 지나가면 끝이에요.</p>
              <p className="mm-hand">사람이 안 보는 그림은, 멈춰있는 그림이에요</p>
            </div>
          </MotionWrapper>

          <MotionWrapper className="mm-split mm-split--rev" whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="mm-round">
              <Image
                src="/images/screenshots/empathy-2b.png"
                alt="야외에서 스케치북에 그림을 그리는 고양이 캐릭터"
                fill
                sizes="320px"
              />
            </div>
            <div className="mm-split__text">
              <p>뮤모는 그림을 &lsquo;찾아오는 이유&rsquo;로 바꿔요.</p>
              <p>지금 베타에서는 페어 일정·구매예약·쿠폰으로 찾아올 이유를 만들어요.</p>
              <p className="mm-hand">광고가 아니라 발걸음이에요</p>
            </div>
          </MotionWrapper>
        </div>
      </section>

      {/* 3. 베타 작가 특전 */}
      <section className="mm-section">
        <div className="mm-wrap">
          <MotionWrapper className="mm-sec-head" whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <p className="mm-hand">지금 합류하시면</p>
            <h2 className="mm-sec-title">베타 작가님께만 드려요</h2>
            <p className="mm-sec-lead">캐릭터 카드 수집은 정식 앱에서 출시 예정이에요. 아래 혜택은 정식 출시 때 적용돼요.</p>
          </MotionWrapper>
          <div className="mm-grid mm-grid--2">
            {BETA_PERKS.map((item) => (
              <div key={item.title} className="mm-card mm-card--lg mm-card--tilt">
                <h3 className="mm-card__title mm-card__title--red mm-card__title--big">{item.title}</h3>
                <p className="mm-card__text">{item.desc}</p>
                <p className="mm-card__note">{item.note}</p>
              </div>
            ))}
          </div>
          <p className="mm-note">베타 기간에 신청하신 작가님께 적용돼요</p>
        </div>
      </section>

      {/* 5. 작가가 얻는 것 */}
      <section className="mm-section">
        <div className="mm-wrap">
          <MotionWrapper className="mm-sec-head" whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="mm-sec-title">작가가 얻는 것</h2>
            <p className="mm-sec-lead">약속드릴 수 있는 것만 적어 두었어요.</p>
          </MotionWrapper>
          <div className="mm-grid mm-grid--3">
            {BENEFITS.map((item) => (
              <div key={item.title} className="mm-card mm-card--tilt">
                <h3 className="mm-card__title">{item.title}</h3>
                <p className="mm-card__text">{item.desc}</p>
                <p className="mm-card__note">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. 페어 비교 */}
      <section className="mm-box mm-box--blue" id="fair-compare">
        <div className="mm-wrap">
          <MotionWrapper className="mm-sec-head" whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <p className="mm-hand">어느 페어에 나갈지 고민될 때</p>
            <h2 className="mm-sec-title">페어 정보를 한눈에 비교해요</h2>
            <p className="mm-sec-lead">방문객 규모, 신청 혜택, 부스 가격을 공식홈을 돌아다니지 않고 견줘 봐요.</p>
          </MotionWrapper>
          <div className="mm-phones mm-phones--3">
            {COMPARE.map((item) => (
              <div key={item.title}>
                <div className="mm-phone">
                  <Image src={item.src} alt={`${item.title} 화면`} fill sizes="(min-width: 1024px) 24vw, 250px" />
                </div>
                <p className="mm-phone-cap">
                  <b>{item.title}</b>
                  <small>{item.desc}</small>
                </p>
              </div>
            ))}
          </div>
          <p className="mm-note">가격과 조건은 바뀔 수 있어요. 신청 전에 주최 측 공식 페이지에서 확인해 주세요.</p>
        </div>
      </section>

      {/* 7. 페어 준비 흐름 */}
      <section className="mm-section" id="fair-flow">
        <div className="mm-wrap">
          <MotionWrapper className="mm-sec-head" whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <p className="mm-hand">작업실 · 판매처 · 페어 부스</p>
            <h2 className="mm-sec-title">페어 준비, 이렇게 써요</h2>
            <p className="mm-sec-lead">행사를 고르고 내 스팟에서 알리기까지의 흐름이에요.</p>
          </MotionWrapper>
          <div className="mm-phones">
            {FAIR_FLOW.map((item, i) => (
              <div key={item.title}>
                <div className="mm-phone">
                  <Image src={item.src} alt={`${item.title} 화면`} fill sizes="(min-width: 1024px) 22vw, 250px" />
                </div>
                <p className="mm-phone-cap">
                  <span className="mm-step-tag">{i + 1}</span>
                  <b>{item.title}</b>
                  <small>{item.phase} · {item.desc}</small>
                </p>
              </div>
            ))}
          </div>
          <p className="mm-note">화면은 예시 데이터로 만든 베타 화면이에요.</p>
        </div>
      </section>

      {/* 8. 참여 일정 */}
      <section className="mm-section">
        <div className="mm-wrap">
          <MotionWrapper className="mm-sec-head" whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="mm-sec-title">이렇게 진행돼요</h2>
          </MotionWrapper>
          <ol className="mm-grid mm-grid--4" style={{ listStyle: 'none', padding: 0 }}>
            {BETA_TIMELINE.map((item) => (
              <li key={item.step} className="mm-card mm-card--num mm-card--tilt">
                <span className="mm-card__num" aria-hidden="true">
                  {Number(item.step)}
                </span>
                <h3 className="mm-card__title">{item.title}</h3>
                <p className="mm-card__note">{item.desc}</p>
              </li>
            ))}
          </ol>
          <p className="mm-note">전국 어디서 활동하셔도 신청할 수 있어요</p>
        </div>
      </section>

      {/* 9. FAQ */}
      <section className="mm-box">
        <div className="mm-wrap mm-narrow">
          <div>
            <FaqAccordion categories={artistFaqCategories} />
            <p className="mm-note">
              <a href="/support#inquiry" style={{ fontWeight: 700 }}>
                더 궁금한 점은 문의해 주세요 →
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* 10. 신청 폼 */}
      <section id="apply" className="mm-section" style={{ scrollMarginTop: '84px' }}>
        <div className="mm-wrap">
          <div className="mm-sec-head mm-sec-head--center">
            <p className="mm-hand">베타 작가 모집</p>
            <h2 className="mm-sec-title">작가로 체험해보기</h2>
            <p className="mm-sec-lead">카카오로 로그인하면 웹앱에서 바로 작가 신청서를 쓰고 스팟 관리 화면을 미리 체험할 수 있어요.</p>
          </div>
          <div className="mm-hero__cta" style={{ justifyContent: 'center' }}>
            <a href={getBetaAppSpotUrl()} className="mm-btn mm-btn--red">
              작가로 체험해보기
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
