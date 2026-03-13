"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { UseTurnstileOptions, UseTurnstileReturn, TurnstileWidgetOptions } from "./types";

const TURNSTILE_SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

// Module-level singleton to prevent duplicate script loads.
// Reset on failure so subsequent attempts can retry.
let scriptPromise: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();

  if (scriptPromise) return scriptPromise;

  // Script may already exist (e.g. added manually or by another instance)
  if (window.turnstile) {
    scriptPromise = Promise.resolve();
    return scriptPromise;
  }

  scriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      // Reset so future calls can retry
      scriptPromise = null;
      reject(new Error("Failed to load Turnstile script"));
    };
    document.head.appendChild(script);
  });

  return scriptPromise;
}

export function useTurnstile({
  siteKey,
  theme = "auto",
  onExpire,
  onSuccess,
  onError,
  size,
  appearance,
  retry,
  "retry-interval": retryInterval,
  action,
  cData,
  language,
  tabindex,
}: UseTurnstileOptions): UseTurnstileReturn {
  const [token, setToken] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const widgetIdRef = useRef<string | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);
  const onExpireRef = useRef(onExpire);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  onExpireRef.current = onExpire;
  onSuccessRef.current = onSuccess;
  onErrorRef.current = onError;

  // Load the Turnstile script
  useEffect(() => {
    if (typeof window === "undefined") return;

    let cancelled = false;
    loadScript()
      .then(() => {
        if (!cancelled) setIsReady(true);
      })
      .catch((err: Error) => {
        if (!cancelled) onErrorRef.current?.(err);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Render widget when both script and container are ready
  const renderWidget = useCallback(() => {
    if (
      !containerRef.current ||
      !window.turnstile ||
      widgetIdRef.current !== null
    ) {
      return;
    }

    const options: TurnstileWidgetOptions = {
      sitekey: siteKey,
      callback: (t: string) => {
        setToken(t);
        onSuccessRef.current?.(t);
      },
      "expired-callback": () => {
        setToken(null);
        onExpireRef.current?.();
      },
      theme,
    };

    // Only include optional fields if explicitly set
    if (size) options.size = size;
    if (appearance) options.appearance = appearance;
    if (retry) options.retry = retry;
    if (retryInterval) options["retry-interval"] = retryInterval;
    if (action) options.action = action;
    if (cData) options.cData = cData;
    if (language) options.language = language;
    if (tabindex !== undefined) options.tabindex = tabindex;

    widgetIdRef.current = window.turnstile.render(containerRef.current, options);
  }, [siteKey, theme, size, appearance, retry, retryInterval, action, cData, language, tabindex]);

  // Attempt render whenever isReady changes
  useEffect(() => {
    if (isReady) renderWidget();
  }, [isReady, renderWidget]);

  // Ref callback: tracks the container DOM node
  const ref = useCallback(
    (node: HTMLElement | null) => {
      // Cleanup previous widget if container changes
      if (containerRef.current && widgetIdRef.current !== null && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
        setToken(null);
      }

      containerRef.current = node;

      // Render if script is already loaded and new node is provided
      if (node && isReady) {
        renderWidget();
      }
    },
    [isReady, renderWidget]
  );

  const reset = useCallback(() => {
    if (widgetIdRef.current !== null && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
    }
    setToken(null);
  }, []);

  return { ref, token, isReady, reset };
}
