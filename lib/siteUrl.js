const DEFAULT_SITE_URL = 'https://www.artiring.com';

export function getSiteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    DEFAULT_SITE_URL
  );
}

// 뮤모 웹앱(app-beta) 주소. 작가로 체험해보기 버튼이 여기로 연결된다.
const DEFAULT_BETA_APP_URL = 'https://app.artiring.com';

/** 웹앱의 스팟 관리(작가 신청·관리) 화면 주소. 로그인 전이면 로그인 뒤 이 화면으로 돌아온다. */
export function getBetaAppSpotUrl() {
  const base = (process.env.NEXT_PUBLIC_BETA_APP_URL || DEFAULT_BETA_APP_URL).replace(/\/+$/, '');
  return `${base}/spot-manage`;
}
