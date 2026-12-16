import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { isUrgentInquiry, isValidDetailType } from '@/lib/support/inquiry';
import { ATTACHMENT_PATH_PATTERN, SUPPORT_UPLOAD_ACTION } from '@/lib/support/attachment';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_TYPES = new Set(['user', 'artist', 'non_user']);
const MAX_LEN = { name: 100, email: 254, title: 200, body: 5000, short: 200 };

// Cloudflare 공식 테스트 시크릿(1x…/2x…/3x…)은 hostname·action을 고정값으로 돌려준다.
const TURNSTILE_TEST_SECRET = /^[123]x0{20,}/;

function json(body, status = 200) {
  return NextResponse.json(body, { status });
}

function allowedHostnames() {
  const hosts = new Set(['www.artiring.com', 'artiring.com']);
  for (const raw of [process.env.NEXT_PUBLIC_SITE_URL, process.env.NEXT_PUBLIC_BASE_URL]) {
    try {
      if (raw) hosts.add(new URL(raw).hostname);
    } catch {
      /* 잘못된 URL은 무시 */
    }
  }
  return hosts;
}

/** 문의 접수 요청마다 Turnstile 토큰을 서버에서 검증한다 (토큰은 1회용). */
async function verifyTurnstile(token) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return { ok: false, status: 503 };
  if (typeof token !== 'string' || !token || token.length > 2048) return { ok: false, status: 400 };

  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret, response: token }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return { ok: false, status: 503 };

    const result = await response.json();
    if (!result.success) return { ok: false, status: 403 };
    if (!TURNSTILE_TEST_SECRET.test(secret)) {
      if (result.action !== SUPPORT_UPLOAD_ACTION) return { ok: false, status: 403 };
      if (!allowedHostnames().has(result.hostname)) return { ok: false, status: 403 };
    }
    return { ok: true };
  } catch {
    return { ok: false, status: 503 };
  }
}

function str(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export async function POST(request) {
  try {
    let input;
    try {
      input = await request.json();
    } catch {
      return json({ error: '요청 형식이 올바르지 않아요.' }, 400);
    }

    // 봇이 채우는 숨김 필드: 성공처럼 응답하되 저장하지 않는다.
    if (typeof input.website === 'string' && input.website.trim()) {
      return json({ success: true, isUrgent: false });
    }

    const type = str(input.type, 20);
    const detailType = str(input.detailType, 50);
    const name = str(input.name, MAX_LEN.name);
    const email = str(input.email, MAX_LEN.email);
    const title = str(input.title, MAX_LEN.title);
    const body = str(input.body, MAX_LEN.body);
    const attachmentPath =
      typeof input.attachmentPath === 'string' ? input.attachmentPath.trim() : '';

    if (input.agreedPrivacy !== true) {
      return json({ error: '개인정보 수집에 동의해주세요.' }, 400);
    }
    if (!ALLOWED_TYPES.has(type)) {
      return json({ error: '문의 유형을 선택해주세요.' }, 400);
    }
    if (!isValidDetailType(type, detailType)) {
      return json({ error: '문의 세부 유형을 선택해주세요.' }, 400);
    }
    if (!name) return json({ error: '이름을 입력해주세요.' }, 400);
    if (!email || !EMAIL_REGEX.test(email)) {
      return json({ error: '올바른 이메일을 입력해주세요.' }, 400);
    }
    if (!title) return json({ error: '문의 제목을 입력해주세요.' }, 400);
    if (body.length < 10) {
      return json({ error: '문의 내용은 10자 이상 입력해주세요.' }, 400);
    }
    if (attachmentPath && !ATTACHMENT_PATH_PATTERN.test(attachmentPath)) {
      return json({ error: '첨부 파일 정보가 올바르지 않아요.' }, 400);
    }

    const verification = await verifyTurnstile(input.turnstileToken);
    if (!verification.ok) {
      const message =
        verification.status === 503
          ? '문의 접수를 잠시 사용할 수 없어요. 잠시 후 다시 시도하거나 이메일로 문의해 주세요.'
          : '스팸 방지 확인에 실패했어요. 페이지를 새로고침한 뒤 다시 시도해 주세요.';
      return json({ error: message }, verification.status);
    }

    const isUrgent = isUrgentInquiry(type, detailType);

    const row = {
      type,
      detail_type: detailType,
      is_urgent: isUrgent,
      name,
      email,
      title,
      body,
      screen_name: type === 'user' ? str(input.screenName, MAX_LEN.short) || null : null,
      artist_or_character_name:
        type === 'artist' ? str(input.artistOrCharacterName, MAX_LEN.short) || null : null,
      organization: type === 'non_user' ? str(input.organization, MAX_LEN.short) || null : null,
      // private 버킷의 path만 저장한다. 관리자 화면이 서명 URL로 조회한다.
      screenshot_urls: attachmentPath ? [attachmentPath] : [],
      agreed_privacy: true,
    };

    const supabase = createServerSupabaseClient();
    const { error: insertError } = await supabase.from('support_inquiries').insert(row);

    if (insertError) {
      console.error('[support-inquiry] insert failed:', insertError);
      return json({ error: '문의 접수에 실패했어요. 잠시 후 다시 시도해주세요.' }, 500);
    }

    return json({ success: true, isUrgent });
  } catch (error) {
    console.error('[support-inquiry] unexpected error:', error);
    return json({ error: '서버 오류가 발생했어요. 잠시 후 다시 시도해주세요.' }, 500);
  }
}
