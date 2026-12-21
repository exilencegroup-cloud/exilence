"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const STORAGE_KEY = "exilence-ai-team-intro-seen-v15";
const LOADER_FINISHED_EVENT = "exilence:website-loader-finished";

type IntroPhase = "checking" | "intro" | "done";

// "The Build Stage": 3D stage where the five agents build a product one by one.
const HoloStageIntro = dynamic(() => import("./HoloStageIntro"), {
  ssr: false,
  loading: () => null,
});

function IntroShield() {
  return (
    <div
      className="fixed inset-0 z-[9997] flex min-h-screen items-center justify-center overflow-hidden bg-[#050607] text-white"
      data-nosnippet
      aria-label="Exilence intro loading"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(89,255,241,0.11),transparent_34%),linear-gradient(180deg,rgba(255,255,255,0.035)_0%,rgba(5,6,7,0.72)_100%)]" />
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <img
          src="/logo.png"
          alt="EXILENCE"
          className="h-auto w-[min(12rem,48vw)] object-contain opacity-90"
        />
      </div>
    </div>
  );
}

function cleanLandingUrl() {
  const url = new URL(window.location.href);
  const hadIntroParams = url.searchParams.has("agents") || url.searchParams.has("intro");

  if (hadIntroParams) {
    url.searchParams.delete("agents");
    url.searchParams.delete("intro");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }
}

function waitForWebsiteLoader(callback: () => void) {
  const browserWindow = window as Window & { __exilenceWebsiteLoaderFinished?: boolean };

  if (browserWindow.__exilenceWebsiteLoaderFinished) {
    callback();
    return () => undefined;
  }

  const fallbackTimer = window.setTimeout(callback, 2600);
  const handleFinished = () => {
    window.clearTimeout(fallbackTimer);
    callback();
  };

  window.addEventListener(LOADER_FINISHED_EVENT, handleFinished, { once: true });

  return () => {
    window.clearTimeout(fallbackTimer);
    window.removeEventListener(LOADER_FINISHED_EVENT, handleFinished);
  };
}

export default function AITeamIntro() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<IntroPhase>("checking");
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    setPhase("checking");
    setSceneReady(false);

    const searchParams = new URLSearchParams(window.location.search);
    const forceReplay = searchParams.get("intro") === "replay" || searchParams.get("agents") === "replay";
    const shouldCleanLandingUrl = searchParams.has("agents") || searchParams.has("intro");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      try {
        window.localStorage.setItem(STORAGE_KEY, "true");
      } catch {}
      if (shouldCleanLandingUrl) cleanLandingUrl();
      setPhase("done");
      return undefined;
    }

    let hasSeenIntro = false;
    try {
      hasSeenIntro = window.localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      hasSeenIntro = false;
    }

    // First visit only; ?intro=replay plays it again.
    if (hasSeenIntro && !forceReplay) {
      if (shouldCleanLandingUrl) cleanLandingUrl();
      setPhase("done");
      return undefined;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, "true");
    } catch {}

    if (shouldCleanLandingUrl) cleanLandingUrl();
    void import("./HoloStageIntro");
    return waitForWebsiteLoader(() => setPhase("intro"));
  }, [pathname]);

  if (phase === "done") return null;

  return (
    <div data-ai-team-intro-root data-nosnippet suppressHydrationWarning>
      {sceneReady ? null : <IntroShield />}
      {phase === "intro" ? (
        <HoloStageIntro onReady={() => setSceneReady(true)} onComplete={() => setPhase("done")} />
      ) : null}
    </div>
  );
}
