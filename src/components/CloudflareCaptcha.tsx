'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';

type CaptchaStatus = 'loading' | 'ready' | 'verifying' | 'verified' | 'error';

type TurnstileWidgetOptions = {
  sitekey: string;
  theme?: 'light' | 'dark' | 'auto';
  size?: 'normal' | 'compact' | 'flexible' | 'invisible';
  execution?: 'render' | 'execute';
  callback?: (token: string) => void;
  'expired-callback'?: () => void;
  'error-callback'?: (errorCode?: string) => void;
  'timeout-callback'?: () => void;
};

declare global {
  interface Window {
    turnstile?: {
      render: (element: HTMLElement, options: TurnstileWidgetOptions) => string;
      execute: (widgetId?: string) => void;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

type CloudflareCaptchaProps = {
  siteKey: string;
  isComplete: boolean;
  resetKey: number;
  onTokenChange: (token: string | null) => void;
};

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

export default function CloudflareCaptcha({
  siteKey,
  isComplete,
  resetKey,
  onTokenChange,
}: CloudflareCaptchaProps) {
  const [status, setStatus] = useState<CaptchaStatus>('loading');
  const statusId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const verificationStartedRef = useRef(false);
  const onTokenChangeRef = useRef(onTokenChange);

  onTokenChangeRef.current = onTokenChange;

  useEffect(() => {
    if (!siteKey.trim()) {
      setStatus('error');
      return;
    }

    let disposed = false;

    const initialize = () => {
      if (disposed) return;

      if (!window.turnstile || !containerRef.current) {
        setStatus('error');
        return;
      }

      if (widgetIdRef.current) return;

      try {
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey.trim(),
          size: 'invisible',
          execution: 'execute',
          theme: 'light',
          callback: (token) => {
            if (disposed) return;

            verificationStartedRef.current = false;
            onTokenChangeRef.current(token);
            setStatus('verified');
          },
          'expired-callback': () => {
            if (disposed) return;

            verificationStartedRef.current = false;
            onTokenChangeRef.current(null);
            setStatus('ready');
          },
          'error-callback': () => {
            if (disposed || !verificationStartedRef.current) return;

            verificationStartedRef.current = false;
            onTokenChangeRef.current(null);
            setStatus('error');
          },
          'timeout-callback': () => {
            if (disposed || !verificationStartedRef.current) return;

            verificationStartedRef.current = false;
            onTokenChangeRef.current(null);
            setStatus('ready');
          },
        });

        setStatus('ready');
      } catch {
        setStatus('error');
      }
    };

    let script = document.querySelector<HTMLScriptElement>(
      'script[data-cloudflare-turnstile="true"]',
    );
    const handleLoad = () => initialize();
    const handleError = () => {
      if (!disposed) setStatus('error');
    };

    if (window.turnstile) {
      initialize();
    } else if (script) {
      script.addEventListener('load', handleLoad);
      script.addEventListener('error', handleError);
    } else {
      script = document.createElement('script');
      script.src = SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.dataset.cloudflareTurnstile = 'true';
      script.addEventListener('load', handleLoad);
      script.addEventListener('error', handleError);
      document.head.appendChild(script);
    }

    return () => {
      disposed = true;
      script?.removeEventListener('load', handleLoad);
      script?.removeEventListener('error', handleError);

      if (window.turnstile && widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          widgetIdRef.current = null;
        }
      }

      widgetIdRef.current = null;
    };
  }, [siteKey]);

  const refresh = useCallback(() => {
    verificationStartedRef.current = false;
    onTokenChangeRef.current(null);

    if (!window.turnstile || !widgetIdRef.current) {
      setStatus('error');
      return;
    }

    try {
      window.turnstile.reset(widgetIdRef.current);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (resetKey > 0) refresh();
  }, [refresh, resetKey]);

  const verify = () => {
    if (!isComplete || status !== 'ready') return;

    if (!window.turnstile || !widgetIdRef.current) {
      onTokenChangeRef.current(null);
      setStatus('error');
      return;
    }

    verificationStartedRef.current = true;
    setStatus('verifying');

    try {
      window.turnstile.execute(widgetIdRef.current);
    } catch {
      verificationStartedRef.current = false;
      onTokenChangeRef.current(null);
      setStatus('error');
    }
  };

  const isDisabled =
    !isComplete ||
    status === 'loading' ||
    status === 'verifying' ||
    status === 'verified' ||
    status === 'error';

  const statusText = {
    loading: 'Loading CAPTCHA...',
    ready: "I'm not a robot",
    verifying: 'Verifying...',
    verified: "I'm not a robot",
    error: 'Verification failed',
  }[status];

  const detailText = {
    loading: 'Please wait',
    ready: isComplete ? '' : 'Complete the required fields first',
    verifying: 'Please wait',
    verified: 'Verification complete',
    error: 'Please try again',
  }[status];

  return (
    <div className="cloudflare-captcha-captcha">
      <div
        className={`cloudflare-captcha-widget ${status === 'verified' ? 'cloudflare-captcha-verified' : ''} ${
          status === 'error' ? 'cloudflare-captcha-error' : ''
        }`}
      >
        <button
          type="button"
          className={`cloudflare-captcha-checkbox ${status === 'verified' ? 'cloudflare-captcha-checked' : ''} ${
            status === 'verifying' ? 'cloudflare-captcha-checking' : ''
          }`}
          role="checkbox"
          aria-checked={status === 'verified'}
          aria-label="I'm not a robot"
          aria-describedby={statusId}
          disabled={isDisabled}
          onClick={verify}
        >
          {status === 'verified' ? (
            <ShieldCheck size={20} aria-hidden="true" />
          ) : status === 'verifying' ? (
            <RefreshCw size={18} className="cloudflare-captcha-spinner" aria-hidden="true" />
          ) : null}
        </button>

        <div className="cloudflare-captcha-copy">
          <strong>{statusText}</strong>
          <small id={statusId} aria-live="polite">
            {detailText}
          </small>
        </div>

        <div className="cloudflare-captcha-brand" aria-label="Cloudflare Turnstile">
          <ShieldCheck size={28} aria-hidden="true" />
          <span>Turnstile</span>
          <small>
            <a
              href="https://www.cloudflare.com/privacypolicy/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy
            </a>
            {' - '}
            <a
              href="https://www.cloudflare.com/website-terms/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Terms
            </a>
          </small>
        </div>

        {status === 'error' && (
          <button
            type="button"
            className="cloudflare-captcha-refresh"
            onClick={refresh}
            aria-label="Refresh CAPTCHA"
          >
            <RefreshCw size={17} aria-hidden="true" />
          </button>
        )}
      </div>

      <div ref={containerRef} className="cloudflare-captcha-invisibleWidget" aria-hidden="true" />
    </div>
  );
}
