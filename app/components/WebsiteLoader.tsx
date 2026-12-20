"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const LOADER_FINISHED_EVENT = "exilence:website-loader-finished";
const LOADER_SESSION_KEY = "exilence-website-loader-seen-v1";
const MIN_LOADER_DURATION_MS = 650;
const LOADER_EXIT_DURATION_MS = 420;
const MAX_LOADER_DURATION_MS = 3000;

// Dev only: add ?loader=preview to any page to keep the loader on screen while designing it
function isLoaderPreview() {
  return process.env.NODE_ENV !== "production" && new URLSearchParams(window.location.search).get("loader") === "preview";
}

type WebsiteLoaderProps = {
  enabled?: boolean;
  oncePerSession?: boolean;
};

export default function WebsiteLoader({ enabled = true, oncePerSession = false }: WebsiteLoaderProps) {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(enabled);
  const [shouldRender, setShouldRender] = useState(enabled);
  useEffect(() => {
    const browserWindow = window as Window & { __exilenceWebsiteLoaderFinished?: boolean };
    const markLoaderFinished = () => {
      browserWindow.__exilenceWebsiteLoaderFinished = true;
      window.dispatchEvent(new Event(LOADER_FINISHED_EVENT));
    };

    if (!enabled) {
      setIsVisible(false);
      setShouldRender(false);
      markLoaderFinished();
      return undefined;
    }

    const keepOnScreen = isLoaderPreview();

    if (oncePerSession && !keepOnScreen) {
      let hasShownLoader = false;
      try {
        hasShownLoader = window.sessionStorage.getItem(LOADER_SESSION_KEY) === "true";
      } catch {
        hasShownLoader = false;
      }

      if (hasShownLoader) {
        setIsVisible(false);
        setShouldRender(false);
        markLoaderFinished();
        return undefined;
      }

      try {
        window.sessionStorage.setItem(LOADER_SESSION_KEY, "true");
      } catch {}
    }

    browserWindow.__exilenceWebsiteLoaderFinished = false;
    setShouldRender(true);
    setIsVisible(true);

    const startedAt = window.performance.now();
    let hideTimer: number | undefined;
    let removeTimer: number | undefined;
    let fallbackTimer: number | undefined;
    let didExit = false;

    const exitLoader = () => {
      if (didExit) return;
      didExit = true;

      const elapsed = window.performance.now() - startedAt;
      const remainingDuration = Math.max(0, MIN_LOADER_DURATION_MS - elapsed);

      hideTimer = window.setTimeout(() => setIsVisible(false), remainingDuration);
      removeTimer = window.setTimeout(
        () => {
          setShouldRender(false);
          markLoaderFinished();
        },
        remainingDuration + LOADER_EXIT_DURATION_MS
      );
    };

    if (keepOnScreen) {
      return () => {
        setIsVisible(false);
        setShouldRender(false);
      };
    }

    if (document.readyState === "complete") {
      exitLoader();
    } else {
      window.addEventListener("load", exitLoader, { once: true });
      fallbackTimer = window.setTimeout(exitLoader, MAX_LOADER_DURATION_MS);
    }

    return () => {
      window.removeEventListener("load", exitLoader);
      if (hideTimer) window.clearTimeout(hideTimer);
      if (removeTimer) window.clearTimeout(removeTimer);
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      setIsVisible(false);
      setShouldRender(false);
    };
  }, [enabled, oncePerSession, pathname]);

  if (!shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 z-[9998] flex min-h-screen items-center justify-center overflow-hidden bg-[#050607] text-white transition-opacity duration-[400ms] ease-out ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
      data-nosnippet
      aria-live="polite"
      aria-label="Website loading"
    >
      <div className="flex w-56 flex-col items-center sm:w-64">
        <img src="/logo.png" alt="Exilence" width={805} height={180} decoding="async" className="h-auto w-36 opacity-90 sm:w-40" />
        <div className="relative mt-8 h-px w-full overflow-hidden bg-white/10" aria-hidden="true">
          <span className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#59FFF1] to-transparent wl-sweep" />
        </div>
      </div>
    </div>
  );
}
