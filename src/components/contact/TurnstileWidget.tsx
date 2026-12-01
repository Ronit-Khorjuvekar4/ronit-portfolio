'use client';
// RONIT — Concept D · Lazy-loaded explicit Cloudflare Turnstile widget wrapper.
// Only loads challenges.cloudflare.com when a public site key is configured and the form nears viewport or receives interaction.
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';

const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileApi {
  render(
    container: string | HTMLElement,
    options: {
      sitekey: string;
      theme?: 'light' | 'dark' | 'auto';
      size?: 'normal' | 'compact' | 'flexible';
      action?: string;
      callback?: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: (errorCode?: string) => void;
    },
  ): string;
  reset(widgetId?: string): void;
  remove(widgetId?: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export interface TurnstileWidgetHandle {
  reset: () => void;
}

interface TurnstileWidgetProps {
  ref?: Ref<TurnstileWidgetHandle>;
  siteKey: string;
  action?: string;
  onTokenChange: (token: string) => void;
}

let turnstileScriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstileApi(): Promise<TurnstileApi> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Turnstile requires a browser window.'));
  }

  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }

  if (turnstileScriptPromise) {
    return turnstileScriptPromise;
  }

  turnstileScriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${TURNSTILE_SCRIPT_SRC}"]`,
    );

    const resolveIfReady = () => {
      if (window.turnstile) {
        resolve(window.turnstile);
      } else {
        turnstileScriptPromise = null;
        reject(new Error('Turnstile API unavailable after script load.'));
      }
    };

    if (existing) {
      existing.addEventListener('load', resolveIfReady, { once: true });
      existing.addEventListener(
        'error',
        () => {
          turnstileScriptPromise = null;
          reject(new Error('Failed to load Turnstile script.'));
        },
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', resolveIfReady, { once: true });
    script.addEventListener(
      'error',
      () => {
        turnstileScriptPromise = null;
        reject(new Error('Failed to load Turnstile script.'));
      },
      { once: true },
    );
    document.head.appendChild(script);
  });

  return turnstileScriptPromise;
}

export function TurnstileWidget({
  ref,
  siteKey,
  action = 'contact_enquiry',
  onTokenChange,
}: TurnstileWidgetProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);

  const [shouldLoad, setShouldLoad] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange;
  }, [onTokenChange]);

  useImperativeHandle(ref, () => ({
    reset() {
      onTokenChangeRef.current('');
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.reset(widgetIdRef.current);
        } catch {
          // Ignore reset errors if widget was unmounted.
        }
      }
    },
  }));

  useEffect(() => {
    if (!siteKey || shouldLoad) return;

    const target = wrapperRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '280px 0px' },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [siteKey, shouldLoad]);

  useEffect(() => {
    if (!siteKey || !shouldLoad) return;

    let cancelled = false;

    loadTurnstileApi()
      .then((api) => {
        if (cancelled || !slotRef.current) return;
        setLoadError(null);

        // Avoid double rendering under React StrictMode remounts.
        slotRef.current.innerHTML = '';
        const sizeMode =
          typeof window !== 'undefined' && window.innerWidth < 380
            ? 'compact'
            : 'flexible';

        widgetIdRef.current = api.render(slotRef.current, {
          sitekey: siteKey,
          theme: 'light',
          size: sizeMode,
          action,
          callback(token) {
            setLoadError(null);
            onTokenChangeRef.current(token);
          },
          'expired-callback'() {
            onTokenChangeRef.current('');
          },
          'error-callback'() {
            onTokenChangeRef.current('');
            setLoadError(
              'Verification challenge could not complete. Please refresh the check or use Email / WhatsApp.',
            );
          },
        });
      })
      .catch(() => {
        if (!cancelled) {
          onTokenChangeRef.current('');
          setLoadError(
            'Human verification widget is unavailable (network or script blocker). You can still reach Ronit directly via Email or WhatsApp.',
          );
        }
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore cleanup error during unmount.
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, shouldLoad, action]);

  if (!siteKey) {
    return null;
  }

  return (
    <div ref={wrapperRef} className="form__turnstile">
      <div
        ref={slotRef}
        className="form__turnstile-slot"
        aria-label="Human verification check"
      />
      {loadError ? (
        <p className="form__turnstile-err" role="alert">
          {loadError}
        </p>
      ) : null}
    </div>
  );
}
