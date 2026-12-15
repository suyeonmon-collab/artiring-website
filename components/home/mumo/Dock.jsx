import Link from 'next/link';
import Image from 'next/image';

// 히어로를 지나면 아래에서 떠오르는 출시 알림 독 (토글은 LandingPage 모션에서)
export default function Dock() {
  return (
    <Link className="mm-dock" href="/structure#preregister" aria-label="출시 알림 받기">
      <Image src="/images/mumo-logo.png" alt="" width={34} height={34} />
      <span>출시 알림 받기</span>
    </Link>
  );
}
