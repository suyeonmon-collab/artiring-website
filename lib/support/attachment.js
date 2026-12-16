/**
 * 비회원 문의 첨부 업로드 (브라우저 전용).
 * Supabase Edge Function `support-attachment-upload`가 Origin + Turnstile + 레이트리밋을 검증하고
 * 서명 업로드 URL과 저장 경로(path)만 돌려준다. 버킷은 private이라 공개 URL은 없다.
 */

export const SUPPORT_UPLOAD_ACTION = 'support_upload';
export const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024;
export const ALLOWED_ATTACHMENT_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const ATTACHMENT_PATH_PATTERN =
  /^inquiries\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|gif)$/;

function functionUrl() {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
  if (!base) throw new Error('첨부 업로드 설정을 확인하지 못했어요.');
  return `${base}/functions/v1/support-attachment-upload`;
}

function messageForError(status, error) {
  if (status === 429 || error === 'Too many uploads') {
    return '첨부를 너무 자주 올렸어요. 잠시 뒤 다시 시도해 주세요.';
  }
  if (status === 403) return '스팸 방지 확인에 실패했어요. 페이지를 새로고침한 뒤 다시 시도해 주세요.';
  if (status === 400) return '첨부 파일 형식을 확인해 주세요. (jpg, png, webp, gif / 2MB 이하)';
  return '첨부 업로드를 시작하지 못했어요. 잠시 후 다시 시도해 주세요.';
}

/** @returns {Promise<string>} Storage 경로(path) */
export async function uploadSupportAttachment(file, captchaToken) {
  if (!ALLOWED_ATTACHMENT_MIME.has(file.type)) {
    throw new Error('이미지만 첨부할 수 있어요. (jpg, png, webp, gif)');
  }
  if (file.size <= 0 || file.size > MAX_ATTACHMENT_BYTES) {
    throw new Error('첨부 이미지는 2MB 이하로 올려 주세요.');
  }
  if (!captchaToken) {
    throw new Error('스팸 방지 확인이 아직 끝나지 않았어요. 잠시 후 다시 시도해 주세요.');
  }

  const prep = await fetch(functionUrl(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
    },
    body: JSON.stringify({
      captchaToken,
      contentType: file.type,
      size: file.size,
    }),
  });

  const result = await prep.json().catch(() => ({}));
  if (!prep.ok || !result.path || !result.signedUrl) {
    throw new Error(messageForError(prep.status, result.error));
  }

  const put = await fetch(result.signedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
  });
  if (!put.ok) throw new Error('첨부 파일을 올리지 못했어요. 잠시 후 다시 시도해 주세요.');

  return result.path;
}
