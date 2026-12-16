'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import TurnstileWidget from '@/components/support/TurnstileWidget';
import {
  ALLOWED_ATTACHMENT_MIME,
  MAX_ATTACHMENT_BYTES,
  SUPPORT_UPLOAD_ACTION,
  uploadSupportAttachment,
} from '@/lib/support/attachment';
import {
  DETAIL_OPTIONS,
  INQUIRY_TYPES,
  URGENT_DETAIL_TYPE,
} from '@/lib/support/inquiry';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAAEcT6cFbKHI0OORl';

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const duration = type === 'error' ? 2500 : 2000;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, type]);

  return (
    <div
      role="alert"
      className={type === 'error' ? 'toast toast-error' : 'toast toast-success'}
    >
      {message}
    </div>
  );
}

const emptyForm = {
  name: '',
  email: '',
  title: '',
  body: '',
  detailType: '',
  screenName: '',
  artistOrCharacterName: '',
  organization: '',
  agreedPrivacy: false,
};

export default function SupportInquiryForm() {
  const [inquiryType, setInquiryType] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [attachment, setAttachment] = useState(null);
  const [website, setWebsite] = useState('');
  const turnstileRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [isComplete, setIsComplete] = useState(false);

  const showToast = useCallback((message, type) => {
    setToast({ message, type });
  }, []);

  const detailOptions = useMemo(
    () => (inquiryType ? DETAIL_OPTIONS[inquiryType] || [] : []),
    [inquiryType]
  );

  const inputClass = (hasError) =>
    `w-full px-4 py-3 border-2 rounded-[14px] bg-white focus:outline-none focus:ring-2 focus:ring-[var(--color-secondary-blue)]/40 ${
      hasError ? 'border-[var(--color-primary)]' : 'border-[var(--color-gray-900)]'
    }`;

  const handleTypeChange = (type) => {
    setInquiryType(type);
    setFormData((prev) => ({
      ...prev,
      detailType: '',
      screenName: '',
      artistOrCharacterName: '',
      organization: '',
    }));
    setErrors({});
  };

  const validate = () => {
    const next = {};

    if (!inquiryType) {
      next.inquiryType = '문의 유형을 선택해주세요.';
    }

    if (!formData.name.trim()) next.name = '이름을 입력해주세요.';

    const email = formData.email.trim();
    if (!email) next.email = '이메일을 입력해주세요.';
    else if (!EMAIL_REGEX.test(email)) next.email = '올바른 이메일 형식이 아니에요.';

    if (!formData.title.trim()) next.title = '문의 제목을 입력해주세요.';

    const body = formData.body.trim();
    if (!body) next.body = '문의 내용을 입력해주세요.';
    else if (body.length < 10) next.body = '문의 내용은 10자 이상 입력해주세요.';

    if (!formData.detailType) next.detailType = '문의 세부 유형을 선택해주세요.';

    if (!formData.agreedPrivacy) {
      next.agreedPrivacy = '개인정보 수집에 동의해주세요.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleAttachmentChange = (e) => {
    const file = (e.target.files || [])[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_ATTACHMENT_MIME.has(file.type)) {
      showToast('이미지만 첨부할 수 있어요. (jpg, png, webp, gif)', 'error');
      return;
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      showToast('첨부 이미지는 2MB 이하로 올려 주세요.', 'error');
      return;
    }
    setAttachment(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      showToast('필수 항목을 확인해 주세요.', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      let attachmentPath = '';
      if (attachment) {
        const uploadToken = await turnstileRef.current?.take();
        attachmentPath = await uploadSupportAttachment(attachment, uploadToken);
      }

      const turnstileToken = await turnstileRef.current?.take();
      if (!turnstileToken) {
        throw new Error('스팸 방지 확인이 끝나지 않았어요. 잠시 후 다시 시도해 주세요.');
      }

      const response = await fetch('/api/support-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: inquiryType,
          detailType: formData.detailType,
          name: formData.name.trim(),
          email: formData.email.trim(),
          title: formData.title.trim(),
          body: formData.body.trim(),
          screenName: formData.screenName.trim(),
          artistOrCharacterName: formData.artistOrCharacterName.trim(),
          organization: formData.organization.trim(),
          agreedPrivacy: true,
          attachmentPath,
          turnstileToken,
          website,
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || '문의 접수에 실패했어요.');
      }

      setIsComplete(true);
      showToast('문의가 접수됐어요.', 'success');
    } catch (error) {
      showToast(error.message || '문의 접수에 실패했어요. 잠시 후 다시 시도해주세요.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isComplete) {
    return (
      <>
        {toast && (
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        )}
        <div className="card p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--color-secondary-blue-light)] flex items-center justify-center text-3xl">
            🐱
          </div>
          <h3 className="font-accent text-xl font-bold text-[var(--color-gray-900)]">
            문의가 접수됐어요
          </h3>
          <p className="mt-3 text-[var(--color-gray-700)] leading-relaxed">
            확인 후 입력하신 이메일로 답변드립니다.
          </p>
        </div>
      </>
    );
  }

  const canSubmit =
    inquiryType &&
    formData.name.trim() &&
    formData.email.trim() &&
    formData.title.trim() &&
    formData.body.trim().length >= 10 &&
    formData.detailType &&
    formData.agreedPrivacy &&
    !isSubmitting;

  return (
    <>
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      <form onSubmit={handleSubmit} className="relative space-y-5" noValidate>
        <fieldset>
          <legend className="block text-sm font-semibold text-[var(--color-gray-900)] mb-3">
            문의 유형 <span className="text-[var(--color-primary)]">*</span>
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {INQUIRY_TYPES.map((item) => {
              const selected = inquiryType === item.value;
              return (
                <label
                  key={item.value}
                  className={`cursor-pointer rounded-[14px] border-2 px-4 py-3 transition-colors ${
                    selected
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)]'
                      : 'border-[var(--color-gray-900)] bg-white hover:bg-[var(--color-secondary-yellow-light)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="inquiryType"
                    value={item.value}
                    checked={selected}
                    onChange={() => handleTypeChange(item.value)}
                    className="sr-only"
                  />
                  <span className="block text-sm font-semibold text-[var(--color-gray-900)]">
                    {item.label}
                  </span>
                  <span className="mt-1 block text-xs text-[var(--color-gray-700)] leading-relaxed">
                    {item.description}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.inquiryType && (
            <p className="mt-2 text-sm text-[var(--color-primary)]">{errors.inquiryType}</p>
          )}
        </fieldset>

        {!inquiryType ? (
          <p className="text-sm text-[var(--color-gray-500)] leading-relaxed">
            문의 유형을 먼저 선택해 주세요. 유형에 맞는 항목이 이어서 나타나요.
          </p>
        ) : (
          <>
            <div>
              <label
                htmlFor="inquiry-detail"
                className="block text-sm font-semibold text-[var(--color-gray-900)] mb-2"
              >
                문의 세부 유형 <span className="text-[var(--color-primary)]">*</span>
              </label>
              <select
                id="inquiry-detail"
                value={formData.detailType}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, detailType: e.target.value }))
                }
                aria-invalid={!!errors.detailType}
                className={inputClass(!!errors.detailType)}
              >
                <option value="">선택해주세요</option>
                {detailOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {errors.detailType && (
                <p className="mt-2 text-sm text-[var(--color-primary)]">{errors.detailType}</p>
              )}
              {inquiryType === 'artist' && formData.detailType === URGENT_DETAIL_TYPE && (
                <p className="mt-3 text-sm text-[var(--color-gray-700)] leading-relaxed rounded-xl bg-[var(--color-gray-100)] px-4 py-3">
                  정지 통지를 받으신 경우, 통지일로부터 2주 안에 이 폼으로 소명 내용을 제출해
                  주세요.
                </p>
              )}
            </div>

            {inquiryType === 'user' && (
              <>
                <div>
                  <label
                    htmlFor="inquiry-screen"
                    className="block text-sm font-semibold text-[var(--color-gray-900)] mb-2"
                  >
                    발생 화면{' '}
                    <span className="text-[var(--color-gray-500)] font-normal">(선택)</span>
                  </label>
                  <input
                    type="text"
                    id="inquiry-screen"
                    value={formData.screenName}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, screenName: e.target.value }))
                    }
                    className={inputClass(false)}
                    placeholder="어느 화면에서 발생했는지 적어주세요"
                  />
                </div>
              </>
            )}

            {inquiryType === 'artist' && (
              <div>
                <label
                  htmlFor="inquiry-artist-name"
                  className="block text-sm font-semibold text-[var(--color-gray-900)] mb-2"
                >
                  등록된 작가명 또는 캐릭터명{' '}
                  <span className="text-[var(--color-gray-500)] font-normal">(선택)</span>
                </label>
                <input
                  type="text"
                  id="inquiry-artist-name"
                  value={formData.artistOrCharacterName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      artistOrCharacterName: e.target.value,
                    }))
                  }
                  className={inputClass(false)}
                  placeholder="작가명 또는 캐릭터명"
                />
              </div>
            )}

            {inquiryType === 'non_user' && (
              <div>
                <label
                  htmlFor="inquiry-org"
                  className="block text-sm font-semibold text-[var(--color-gray-900)] mb-2"
                >
                  소속·기관명{' '}
                  <span className="text-[var(--color-gray-500)] font-normal">(선택)</span>
                </label>
                <input
                  type="text"
                  id="inquiry-org"
                  value={formData.organization}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, organization: e.target.value }))
                  }
                  className={inputClass(false)}
                  placeholder="소속 또는 기관명"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="inquiry-name"
                className="block text-sm font-semibold text-[var(--color-gray-900)] mb-2"
              >
                이름 <span className="text-[var(--color-primary)]">*</span>
              </label>
              <input
                type="text"
                id="inquiry-name"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                autoComplete="name"
                aria-invalid={!!errors.name}
                className={inputClass(!!errors.name)}
                placeholder="이름을 입력해주세요"
              />
              {errors.name && (
                <p className="mt-2 text-sm text-[var(--color-primary)]">{errors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="inquiry-email"
                className="block text-sm font-semibold text-[var(--color-gray-900)] mb-2"
              >
                이메일 <span className="text-[var(--color-primary)]">*</span>
              </label>
              <input
                type="email"
                id="inquiry-email"
                value={formData.email}
                onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                autoComplete="email"
                aria-invalid={!!errors.email}
                className={inputClass(!!errors.email)}
                placeholder="답변 받을 이메일"
              />
              {errors.email && (
                <p className="mt-2 text-sm text-[var(--color-primary)]">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="inquiry-title"
                className="block text-sm font-semibold text-[var(--color-gray-900)] mb-2"
              >
                문의 제목 <span className="text-[var(--color-primary)]">*</span>
              </label>
              <input
                type="text"
                id="inquiry-title"
                value={formData.title}
                onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                aria-invalid={!!errors.title}
                className={inputClass(!!errors.title)}
                placeholder="문의 제목을 입력해주세요"
              />
              {errors.title && (
                <p className="mt-2 text-sm text-[var(--color-primary)]">{errors.title}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="inquiry-body"
                className="block text-sm font-semibold text-[var(--color-gray-900)] mb-2"
              >
                문의 내용 <span className="text-[var(--color-primary)]">*</span>
              </label>
              <textarea
                id="inquiry-body"
                value={formData.body}
                onChange={(e) => setFormData((prev) => ({ ...prev, body: e.target.value }))}
                rows={5}
                aria-invalid={!!errors.body}
                className={`${inputClass(!!errors.body)} resize-y min-h-[140px]`}
                placeholder="문의하실 내용을 자세히 적어주세요 (최소 10자)"
              />
              {errors.body && (
                <p className="mt-2 text-sm text-[var(--color-primary)]">{errors.body}</p>
              )}
            </div>


            <div>
              <label
                htmlFor="inquiry-attachment"
                className="block text-sm font-semibold text-[var(--color-gray-900)] mb-2"
              >
                이미지 첨부{' '}
                <span className="text-[var(--color-gray-500)] font-normal">
                  (선택, 1장 · 2MB 이하)
                </span>
              </label>
              <input
                type="file"
                id="inquiry-attachment"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleAttachmentChange}
                aria-describedby="inquiry-attachment-help"
                className="block w-full text-sm text-[var(--color-gray-700)] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[var(--color-primary-light)] file:text-[var(--color-primary)] hover:file:opacity-90"
              />
              <p
                id="inquiry-attachment-help"
                className="mt-2 text-xs text-[var(--color-gray-500)] leading-relaxed"
              >
                jpg·png·webp·gif 형식. 첨부한 이미지는 문의 답변 목적으로만 쓰이고 관리자만 볼 수
                있어요.
              </p>
              {attachment && (
                <div className="mt-3 flex items-center justify-between gap-3 text-sm text-[var(--color-gray-700)] bg-[var(--color-gray-100)] rounded-lg px-3 py-2">
                  <span className="truncate">{attachment.name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    aria-label={`첨부 ${attachment.name} 삭제`}
                    className="flex-shrink-0 text-[var(--color-primary)] font-semibold hover:underline"
                  >
                    삭제
                  </button>
                </div>
              )}
            </div>

            <div className="pt-2">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.agreedPrivacy}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, agreedPrivacy: e.target.checked }))
                  }
                  className="mt-1 w-4 h-4 accent-[var(--color-primary)] flex-shrink-0"
                />
                <span className="text-sm text-[var(--color-gray-700)] leading-relaxed">
                  <span className="font-semibold text-[var(--color-gray-900)]">
                    개인정보 수집·이용에 동의합니다
                  </span>
                  <span className="text-[var(--color-primary)]"> (필수)</span>
                  <br />
                  수집 항목: 이름·이메일·문의 내용 / 목적: 문의 답변 / 보관기간: 답변 완료 후
                  한 달
                </span>
              </label>
              {errors.agreedPrivacy && (
                <p className="mt-2 text-sm text-[var(--color-primary)]">{errors.agreedPrivacy}</p>
              )}
            </div>


            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="inquiry-website">웹사이트 (비워 두세요)</label>
              <input
                type="text"
                id="inquiry-website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <TurnstileWidget
              ref={turnstileRef}
              siteKey={TURNSTILE_SITE_KEY}
              action={SUPPORT_UPLOAD_ACTION}
            />

            <button
              type="submit"
              disabled={!canSubmit}
              className="w-full btn-download disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:opacity-50"
            >
              {isSubmitting ? (attachment ? '첨부 업로드·접수 중...' : '보내는 중...') : '문의 보내기'}
            </button>
          </>
        )}
      </form>
    </>
  );
}
