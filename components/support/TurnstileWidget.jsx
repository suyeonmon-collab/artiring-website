'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const TOKEN_WAIT_MS = 30000;

let scriptPromise = null;

function loadTurnstileScript() {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile missing'));
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('turnstile load failed'));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

/**
 * Cloudflare Turnstile 위젯.
 * 토큰은 1회용이라 take()로 꺼내 쓰면 위젯을 바로 리셋해 다음 토큰을 미리 받아 둔다
 * (첨부 업로드 + 문의 접수 검증에 토큰이 두 번 필요하기 때문).
 */
const TurnstileWidget = forwardRef(function TurnstileWidget({ siteKey, action }, ref) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const tokenRef = useRef(null);
  const waitersRef = useRef([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;

    const flush = (token) => {
      const waiters = waitersRef.current;
      waitersRef.current = [];
      waiters.forEach((resolve) => resolve(token));
    };

    loadTurnstileScript()
      .then((turnstile) => {
        if (cancelled || !containerRef.current) return;
        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: siteKey,
          action,
          theme: 'light',
          language: 'ko',
          callback: (token) => {
            tokenRef.current = token;
            setStatus('ready');
            flush(token);
          },
          'expired-callback': () => {
            tokenRef.current = null;
            setStatus('loading');
          },
          'timeout-callback': () => {
            tokenRef.current = null;
            setStatus('loading');
          },
          'error-callback': () => {
            tokenRef.current = null;
            setStatus('error');
            flush(null);
          },
        });
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current !== null && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
      }
      widgetIdRef.current = null;
    };
  }, [siteKey, action]);

  useImperativeHandle(ref, () => ({
    /** 검증 토큰 1개를 꺼내고 위젯을 리셋한다. 준비 전이면 최대 30초 기다린다. null이면 검증 실패 */
    take() {
      const rearm = () => {
        tokenRef.current = null;
        setStatus('loading');
        if (widgetIdRef.current !== null && window.turnstile) {
          window.turnstile.reset(widgetIdRef.current);
        }
      };

      if (tokenRef.current) {
        const token = tokenRef.current;
        rearm();
        return Promise.resolve(token);
      }

      return new Promise((resolve) => {
        const timer = setTimeout(() => {
          waitersRef.current = waitersRef.current.filter((w) => w !== onToken);
          resolve(null);
        }, TOKEN_WAIT_MS);
        const onToken = (token) => {
          clearTimeout(timer);
          if (token) rearm();
          resolve(token);
        };
        waitersRef.current.push(onToken);
      });
    },
  }));

  return (
    <div>
      <div ref={containerRef} className="min-h-[65px]" />
      <p
        role="status"
        aria-live="polite"
        className="mt-1 text-xs text-[var(--color-gray-500)]"
      >
        {status === 'ready' && '스팸 방지 확인이 완료됐어요.'}
        {status === 'loading' && '스팸 방지 확인 중이에요…'}
        {status === 'error' &&
          '스팸 방지 확인을 불러오지 못했어요. 새로고침하거나 이메일로 문의해 주세요.'}
      </p>
    </div>
  );
});

export default TurnstileWidget;
