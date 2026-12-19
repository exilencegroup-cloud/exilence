"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const LOADER_FINISHED_EVENT = "exilence:website-loader-finished";
const LOADER_SESSION_KEY = "exilence-website-loader-seen-v1";
const MIN_LOADER_DURATION_MS = 650;
const LOADER_EXIT_DURATION_MS = 420;
const MAX_LOADER_DURATION_MS = 3000;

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

    if (oncePerSession) {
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
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(89,255,241,0.13),transparent_34%),linear-gradient(180deg,rgba(255,255,255,0.04)_0%,rgba(5,6,7,0.7)_100%)]" />
      <div className="absolute left-1/2 top-1/2 h-[min(34rem,78vw)] w-[min(34rem,78vw)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 opacity-60" />
      <div className="absolute left-1/2 top-1/2 h-[min(24rem,62vw)] w-[min(24rem,62vw)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#59FFF1]/20 opacity-70" />

      <div className="relative z-10 flex min-h-[24rem] w-full max-w-3xl flex-col items-center justify-center px-6 text-center sm:min-h-[28rem]">
        <div className="relative h-[18rem] w-[11.25rem] sm:h-[24rem] sm:w-[15rem]">
          <div className="absolute left-1/2 top-[51%] h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#59FFF1]/18 blur-3xl website-loader-pulse" />
          <div className="absolute bottom-4 left-1/2 h-10 w-36 -translate-x-1/2 rounded-full bg-black/55 blur-xl" />
          <img
            src="/agents/final/atom-final.webp"
            alt="Atom system architect agent"
            width={760}
            height={1500}
            fetchPriority="high"
            decoding="async"
            className="relative z-10 h-full w-full object-contain website-loader-agent"
          />
          <span className="absolute left-5 right-5 top-[27%] z-20 h-px bg-gradient-to-r from-transparent via-[#59FFF1] to-transparent opacity-80 website-loader-scan" />
          <span className="absolute right-8 top-[32%] z-20 h-3 w-3 rounded-full bg-[#59FFF1] shadow-[0_0_24px_rgba(89,255,241,0.95)] website-loader-ping" />
        </div>

        <div className="mt-2" aria-hidden="true">
          <div className="mx-auto mt-5 h-[3px] w-40 overflow-hidden rounded-full bg-white/10 sm:w-48">
            <span className="block h-full w-1/2 rounded-full bg-[#59FFF1] website-loader-progress" />
          </div>
        </div>
      </div>
    </div>
  );
}
