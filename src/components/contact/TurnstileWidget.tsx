'use client';
// RONIT — Concept D · Deferred explicit Cloudflare Turnstile widget wrapper.
// Only loads challenges.cloudflare.com once activated (form focus/pointer/interaction) and cleans up on pagehide to keep bf-cache friendly.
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
  activated?: boolean;
  onActivate?: () => void;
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
  activated = false,
  onActivate,
  onTokenChange,
}: TurnstileWidgetProps) {
  const slotRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);

  const [manualLoad, setManualLoad] = useState(false);
  const [mountNonce, setMountNonce] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);

  const shouldLoad = Boolean(siteKey) && (activated || manualLoad);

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

  // Tear down any third-party Turnstile iframe on pagehide and re-render cleanly if restored from bf-cache.
  useEffect(() => {
    if (!siteKey) return;

    const handlePageHide = () => {
      onTokenChangeRef.current('');
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore unmount errors during navigation.
        }
        widgetIdRef.current = null;
      }
      if (slotRef.current) {
        slotRef.current.innerHTML = '';
      }
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setMountNonce((n) => n + 1);
      }
    };

    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [siteKey]);

  useEffect(() => {
    if (!siteKey || !shouldLoad) return;

    let cancelled = false;

    loadTurnstileApi()
      .then((api) => {
        if (cancelled || !slotRef.current) return;
        setLoadError(null);

        slotRef.current.innerHTML = '';
        const sizeMode =
          typeof window !== 'undefined' && window.innerWidth < 380 ? 'compact' : 'flexible';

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
  }, [siteKey, shouldLoad, action, mountNonce]);

  if (!siteKey) {
    return null;
  }

  return (
    <div className="form__turnstile" role="group" aria-label="Human verification check">
      {shouldLoad ? (
        <div ref={slotRef} className="form__turnstile-slot" />
      ) : (
        <div className="form__turnstile-slot">
          <button
            type="button"
            className="form__turnstile-prompt"
            onClick={() => {
              setManualLoad(true);
              onActivate?.();
            }}
          >
            Click or focus any field to load human verification
          </button>
        </div>
      )}
      {loadError ? (
        <p className="form__turnstile-err" role="alert">
          {loadError}
        </p>
      ) : null}
    </div>
  );
}
