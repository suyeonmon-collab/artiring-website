import LandingPage from '@/components/home/LandingPage';
import { getSiteUrl } from '@/lib/siteUrl';

export const metadata = {
  title: {
    absolute: '아티링 | 일러스트 작가와 작품을 만나는 뮤모',
  },
  description: '뮤모는 일러스트 작가와 작품을 만나는 앱입니다. 2027년 1월 베타 아트를 먼저 열고, 여행지 카드 수집은 정식 출시에서 열립니다.',
  metadataBase: new URL(getSiteUrl()),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: '아티링 | 일러스트 작가와 작품을 만나는 뮤모',
    description: '뮤모는 일러스트 작가와 작품을 만나는 앱입니다. 2027년 1월 베타 아트를 먼저 열고, 여행지 카드 수집은 정식 출시에서 열립니다.',
    type: 'website',
    url: '/',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function HomePage() {
  return <LandingPage />;
}
