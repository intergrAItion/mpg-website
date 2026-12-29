"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef } from "react";

type Widget = {
  render(element: HTMLElement, options: {
    sitekey: string;
    action: string;
    appearance: "interaction-only";
    "response-field": false;
    callback: (token: string) => void;
    "error-callback": () => void;
    "expired-callback": () => void;
    "timeout-callback": () => void;
  }): string;
  remove(id: string): void;
};

function getWidget() {
  return (window as Window & { turnstile?: Widget }).turnstile;
}

export default function EnquiryVerification({ siteKey, onToken, onError }: {
  siteKey: string;
  onToken(token: string): void;
  onError(): void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);

  const render = useCallback(() => {
    const widget = getWidget();
    if (!widget || !container.current || widgetId.current !== null) return;
    try {
      widgetId.current = widget.render(container.current, {
        sitekey: siteKey,
        action: "contact",
        appearance: "interaction-only",
        "response-field": false,
        callback: onToken,
        "error-callback": onError,
        "expired-callback": () => onToken(""),
        "timeout-callback": onError,
      });
    } catch {
      onError();
    }
  }, [siteKey, onToken, onError]);

  useEffect(() => {
    render();
    return () => {
      if (widgetId.current !== null) {
        const id = widgetId.current;
        widgetId.current = null;
        getWidget()?.remove(id);
      }
    };
  }, [render]);

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={render} onError={onError} />
      <div ref={container} />
    </>
  );
}
