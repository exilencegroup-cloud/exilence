"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/*
 * "Problem to launch" intro.
 *
 * A client problem (500 support tickets a day) floats in as a cloud of tickets. The five Exilence
 * agents then solve it on stage, one stage each, while a product screen in the middle builds up:
 *   Problem -> Research (Aurora) -> Design (Atom) -> Build (Nexa) -> Test (Lumi) -> Launch (Sage) -> Result
 * The camera finally flies into the finished screen and the site appears behind it.
 *
 * Edit the story in STAGES (labels and typed captions), KPI / TICKETS / QUESTIONS (screen content)
 * and T (timing, seconds).
 *
 * Review frame by frame: /?intro=replay&introdebug=1 pauses it; in the console
 * __exilenceIntro.seek(6) renders the moment at 6 s (__exilenceIntro.duration is the total).
 */

const ASSET_VERSION = "final-agents-v5";

type AgentId = "aurora" | "atom" | "nexa" | "lumi" | "sage";

const AGENTS: { id: AgentId; name: string; role: string; color: number; css: string }[] = [
  { id: "aurora", name: "Aurora", role: "Research Analyst", color: 0xffd984, css: "#FFD984" },
  { id: "atom", name: "Atom", role: "System Architect", color: 0x59fff1, css: "#59FFF1" },
  { id: "nexa", name: "Nexa", role: "Developer", color: 0xf06bff, css: "#F06BFF" },
  { id: "lumi", name: "Lumi", role: "Tester", color: 0x66d8ff, css: "#66D8FF" },
  { id: "sage", name: "Sage", role: "Marketer", color: 0xb896ff, css: "#B896FF" },
];

type StageKey = "problem" | "research" | "design" | "build" | "test" | "launch" | "result";

const STAGES: { key: StageKey; label: string; line: string; agent: AgentId | null }[] = [
  { key: "problem", label: "Problem", line: "A client gets 500 support tickets a day. Most are repeats.", agent: null },
  { key: "research", label: "Research", line: "Aurora finds it: 68% are the same 12 questions.", agent: "aurora" },
  { key: "design", label: "Design", line: "Atom blueprints the flow and designs the interface.", agent: "atom" },
  { key: "build", label: "Build", line: "Nexa builds the AI agent and plugs in the helpdesk.", agent: "nexa" },
  { key: "test", label: "Test", line: "Lumi tests it on 1,000 real tickets. All passed.", agent: "lumi" },
  { key: "launch", label: "Launch", line: "Sage takes it live on chat and email.", agent: "sage" },
  { key: "result", label: "Result", line: "60% less manual work. Meet the Exilence AI team.", agent: null },
];

// Stage start times in seconds (total about 12 s).
const T = {
  problem: 0.15,
  research: 1.75,
  design: 3.55,
  build: 5.55,
  test: 7.15,
  launch: 8.35,
  result: 9.55,
  fly: 10.95,
  fade: 11.75,
  end: 12.3,
};

const TYPE_SPEED = 58; // caption characters per second

const KPI: [string, string, string][] = [
  ["500", "Tickets today", "#0E9F98"],
  ["68%", "Repeat questions", "#F59E0B"],
  ["312", "Auto-resolved", "#22C55E"],
  ["38s", "Avg. reply", "#3B82F6"],
  ["4.8", "CSAT", "#8B5CF6"],
  ["188", "To your team", "#EC4899"],
];
const QUESTIONS: [string, number][] = [
  ["Where is my order?", 142],
  ["Reset my password", 96],
  ["Refund status", 71],
  ["Change address", 54],
];
const TICKETS: [string, string, boolean][] = [
  ["#4821", "Where is my order?", true],
  ["#4820", "Reset my password", true],
  ["#4819", "Invoice shows wrong VAT", false],
  ["#4818", "Where is my order?", true],
  ["#4817", "Refund status", true],
  ["#4816", "Bulk pricing for 400 seats", false],
  ["#4815", "Where is my order?", true],
];

const C = {
  brand: 0x59fff1,
  deep: 0x0e9f98,
  gold: 0xffd984,
  pink: 0xf06bff,
  violet: 0xb896ff,
  sky: 0x66d8ff,
  green: 0x3ddc97,
  bg: 0x04070a,
};

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function withTimeout<V>(promise: Promise<V>, ms: number): Promise<V> {
  return Promise.race([
    promise,
    new Promise<V>((_, reject) => window.setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms)),
  ]);
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const INTRO_CSS = `
.xb-intro { position: fixed; inset: 0; z-index: 10000; overflow: hidden; background: #04070a; color: #eaf6f5; font-family: var(--font-inter), Inter, system-ui, sans-serif; }
.xb-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.xb-vignette { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%); }
.xb-top, .xb-skip, .xb-host, .xb-steps { opacity: 0; transition: opacity .6s ease; }
.xb-intro.is-started .xb-top, .xb-intro.is-started .xb-skip, .xb-intro.is-started .xb-host, .xb-intro.is-started .xb-steps { opacity: 1; }
.xb-intro.is-leaving .xb-top, .xb-intro.is-leaving .xb-host, .xb-intro.is-leaving .xb-steps { opacity: 0; transition-duration: .35s; }

.xb-top { position: absolute; top: 26px; left: 32px; display: flex; align-items: center; gap: 18px; }
.xb-logo { height: 34px; width: auto; }
.xb-kicker { display: flex; align-items: center; gap: 9px; padding-left: 18px; border-left: 1px solid rgba(255,255,255,.16); font-size: .68rem; font-weight: 600; letter-spacing: .22em; text-transform: uppercase; color: #9ff7ef; }
.xb-kicker i { width: 7px; height: 7px; border-radius: 50%; background: #59fff1; box-shadow: 0 0 10px #59fff1; animation: xbBlink 1.2s ease-in-out infinite; }
@keyframes xbBlink { 50% { opacity: .25; } }

.xb-skip { position: absolute; top: 24px; right: 32px; display: inline-flex; align-items: center; gap: 8px; padding: 9px 18px; border-radius: 999px; border: 1px solid rgba(255,255,255,.22); background: rgba(255,255,255,.06); color: #eaf6f5; font-family: inherit; font-size: .82rem; font-weight: 600; line-height: 1; letter-spacing: .02em; cursor: pointer; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); transition: background .2s ease, border-color .2s ease, opacity .6s ease; }
.xb-skip:hover { background: rgba(89,255,241,.14); border-color: rgba(89,255,241,.6); }
.xb-skip:focus-visible { outline: 2px solid #59fff1; outline-offset: 3px; }

.xb-tags { position: absolute; inset: 0; pointer-events: none; }
.xb-tag { position: absolute; left: 0; top: 0; display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; padding: 6px 13px; border-radius: 999px; font-size: .74rem; font-weight: 600; color: #eaf6f5; background: rgba(6,14,18,.74); border: 1px solid rgba(89,255,241,.3); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); opacity: 0; transition: opacity .35s ease, border-color .3s ease, background .3s ease; will-change: transform; }
.xb-tag.on.active, .xb-tag.on.is-good, .xb-tag.on.is-soft, .xb-tag.on.is-obj, .xb-tag.on.is-bad, .xb-tag.on.is-result { opacity: 1; }
.xb-tag.active { border-color: var(--c); background: rgba(8,20,26,.88); box-shadow: 0 0 18px color-mix(in srgb, var(--c) 40%, transparent); }
.xb-tag.is-soft { background: rgba(6,14,18,.55); font-weight: 500; color: #c9f5f1; }
.xb-tag.is-good { border-color: rgba(61,220,151,.7); color: #d9fbe9; }
.xb-tag.is-bad { border-color: rgba(255,120,110,.7); color: #ffe1dc; }
.xb-tag.is-result { padding: 10px 22px; font-size: 1.05rem; border-color: rgba(89,255,241,.75); background: rgba(6,18,20,.85); box-shadow: 0 0 34px rgba(89,255,241,.35); }
.xb-tag.is-result b { font-size: 1.5rem; color: #59fff1; margin-right: 4px; }
.xb-tag .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--c); box-shadow: 0 0 8px var(--c); flex: none; }
.xb-tag .dot.live { animation: xbBlink 1s ease-in-out infinite; }
.xb-tag .tick { color: #3ddc97; font-weight: 700; }
.xb-tag small { font-weight: 500; opacity: .65; font-size: .68rem; }

.xb-host { position: absolute; left: 50%; bottom: 84px; transform: translateX(-50%); display: flex; align-items: center; gap: 12px; }
.xb-avatar { width: 54px; height: 54px; border-radius: 50%; flex: none; background: #0b1a1d url(/brand/exilence-mark.webp) center / 62% no-repeat; border: 2px solid var(--c, #59fff1); box-shadow: 0 0 24px color-mix(in srgb, var(--c, #59fff1) 60%, transparent); transition: border-color .3s ease, box-shadow .3s ease; }
.xb-avatar.is-agent { background-size: 250% auto; background-position: 50% 3%; background-color: #10161a; }
.xb-bubble { position: relative; min-width: 340px; max-width: 560px; padding: 9px 20px 11px; border-radius: 16px; background: #fff; color: #0c1417; box-shadow: 0 12px 40px rgba(0,0,0,.45), 0 0 0 1px rgba(89,255,241,.25); }
.xb-bubble::before { content: ''; position: absolute; left: -7px; top: 50%; width: 14px; height: 14px; background: #fff; transform: translateY(-50%) rotate(45deg); border-radius: 2px; }
.xb-bubble b { position: relative; display: flex; gap: 8px; align-items: baseline; font-size: .62rem; letter-spacing: .16em; text-transform: uppercase; color: #0b7f79; }
.xb-bubble b small { font-size: .58rem; letter-spacing: .12em; color: #7b8890; font-weight: 600; }
.xb-line { position: relative; display: block; min-height: 1.5em; font-size: 1.02rem; font-weight: 600; line-height: 1.45; }
.xb-line::after { content: ''; display: inline-block; width: 2px; height: 1em; margin-left: 2px; vertical-align: -0.15em; background: #0e9f98; animation: xbBlink .8s steps(2) infinite; }

.xb-steps { position: absolute; left: 50%; bottom: 28px; transform: translateX(-50%); display: flex; gap: 8px; list-style: none; margin: 0; padding: 0; }
.xb-steps li { width: 88px; display: flex; flex-direction: column; gap: 8px; font-size: .6rem; font-weight: 600; letter-spacing: .13em; text-transform: uppercase; color: rgba(234,246,245,.35); transition: color .3s ease; }
.xb-steps li i { display: block; height: 3px; border-radius: 3px; background: rgba(255,255,255,.12); overflow: hidden; }
.xb-steps li b { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #0e9f98, #59fff1); box-shadow: 0 0 8px #59fff1; }
.xb-steps li.active, .xb-steps li.done { color: #c9f5f1; }

@media (max-width: 767px) {
  .xb-top { top: 18px; left: 18px; }
  .xb-logo { height: 22px; }
  .xb-kicker { display: none; }
  .xb-skip { top: 14px; right: 14px; padding: 8px 14px; font-size: .76rem; }
  .xb-host { bottom: 56px; width: calc(100% - 28px); justify-content: center; }
  .xb-avatar { width: 42px; height: 42px; }
  .xb-bubble { min-width: 0; max-width: 80vw; padding: 8px 14px 10px; }
  .xb-line { font-size: .86rem; min-height: 2.9em; }
  .xb-steps { bottom: 24px; gap: 5px; }
  .xb-steps li { width: 34px; }
  .xb-steps li span { display: none; }
  .xb-tag { font-size: .64rem; padding: 4px 9px; }
  .xb-tag.is-result { font-size: .82rem; padding: 7px 14px; }
  .xb-tag.is-result b { font-size: 1.1rem; }
}
`;

type AgentBuildIntroProps = {
  onComplete?: () => void;
};

export default function AgentBuildIntro({ onComplete }: AgentBuildIntroProps) {
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tagsRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const nameRef = useRef<HTMLElement>(null);
  const avatarRef = useRef<HTMLSpanElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);
  const finishedRef = useRef(false);
  const cleanupRef = useRef<() => void>(() => undefined);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finish = useCallback(
    (fast: boolean) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const done = () => {
        cleanupRef.current();
        document.documentElement.classList.remove("ai-team-intro-active");
        onCompleteRef.current?.();
      };
      const root = rootRef.current;
      if (fast && root) {
        root.style.transition = "opacity .35s ease";
        root.style.opacity = "0";
        window.setTimeout(done, 360);
      } else {
        done();
      }
    },
    []
  );

  useEffect(() => {
    setPortalTarget(document.body);
  }, []);

  useEffect(() => {
    if (!portalTarget) return undefined;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const tagsEl = tagsRef.current;
    const lineEl = lineRef.current;
    const nameEl = nameRef.current;
    const avatarEl = avatarRef.current;
    const stepsEl = stepsRef.current;
    if (!root || !canvas || !tagsEl || !lineEl || !nameEl || !avatarEl || !stepsEl) return undefined;

    if (!hasWebGL()) {
      finish(false);
      return undefined;
    }

    document.documentElement.classList.add("ai-team-intro-active");
    const debug = new URLSearchParams(window.location.search).get("introdebug") === "1";
    let disposed = false;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish(true);
    };
    document.addEventListener("keydown", onKey);
    cleanupRef.current = () => document.removeEventListener("keydown", onKey);

    const run = async () => {
      const nav = navigator as Navigator & { deviceMemory?: number };
      const low = (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory !== undefined && nav.deviceMemory <= 4);
      const fontFamily = getComputedStyle(document.body).fontFamily || "Inter, system-ui, sans-serif";
      const font = (weight: number, px: number) => `${weight} ${px}px ${fontFamily}`;

      // Load the agent renders before anything is drawn (give up quietly on very slow connections).
      const loadTex = (url: string) =>
        new Promise<THREE.Texture | null>((resolve) => {
          new THREE.TextureLoader().load(url, (texture) => resolve(texture), undefined, () => resolve(null));
        });
      let agentTex: (THREE.Texture | null)[];
      try {
        [agentTex] = await withTimeout(
          Promise.all([
            Promise.all(AGENTS.map((agent) => loadTex(`/agents/final/${agent.id}-final.webp?v=${ASSET_VERSION}`))),
            document.fonts ? withTimeout(document.fonts.ready, 1200).catch(() => undefined) : Promise.resolve(),
          ]),
          debug ? 60000 : 7000
        );
      } catch (error) {
        console.warn("[intro] skipped:", (error as Error).message);
        finish(false);
        return;
      }
      if (disposed) {
        agentTex.forEach((texture) => texture?.dispose());
        return;
      }

      // ---------- renderer / scene ----------
      const dpr = Math.min(window.devicePixelRatio || 1, low ? 1.5 : 2);
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: debug });
      renderer.setPixelRatio(dpr);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      renderer.toneMapping = THREE.NeutralToneMapping;
      renderer.toneMappingExposure = 1.0;
      renderer.setClearColor(C.bg, 1);

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(C.bg, 0.06);
      scene.background = new THREE.Color(C.bg);
      const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.05, 120);

      let composer: EffectComposer | null = null;
      if (!low) {
        composer = new EffectComposer(renderer);
        composer.setPixelRatio(dpr);
        composer.setSize(window.innerWidth, window.innerHeight);
        composer.addPass(new RenderPass(scene, camera));
        composer.addPass(new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.8, 0.4, 0.92));
        composer.addPass(new OutputPass());
      }

      scene.add(new THREE.HemisphereLight(0xd6fffb, 0x0a1214, 0.9));
      const keyLight = new THREE.DirectionalLight(0xffffff, 1.75);
      keyLight.position.set(3, 6, 8);
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight(C.brand, 2.2);
      rimLight.position.set(-4, 3, -6);
      scene.add(rimLight);

      const disposables: { dispose: () => void }[] = [];
      const keep = <D extends { dispose: () => void }>(item: D) => {
        disposables.push(item);
        return item;
      };
      agentTex.forEach((texture) => texture && keep(texture));
      const glow = (hex: number, k = 2) => new THREE.Color(hex).multiplyScalar(k);
      const rand = mulberry32(11);
      const basic = (params: THREE.MeshBasicMaterialParameters) =>
        keep(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...params }));
      const glowMat = (hex: number, k = 2.4, params: THREE.MeshBasicMaterialParameters = {}) =>
        keep(new THREE.MeshBasicMaterial({ color: glow(hex, k), ...params }));

      // ---------- layout (landscape vs portrait) ----------
      const W = 4.8;
      const H = 3.2; // product screen is 3:2
      const aspect = window.innerWidth / window.innerHeight;
      const portrait = aspect < 1;
      type Layout = {
        scale: number;
        S: THREE.Vector3;
        floor: number;
        lookY: number;
        lookX: number;
        bots: Record<AgentId, [number, number]>;
        core: [number, number, number];
        hub: [number, number, number];
        need: [number, number];
      };
      const L: Layout = portrait
        ? {
            scale: 0.72,
            S: new THREE.Vector3(0, 1.2, 0),
            floor: -1.75,
            lookY: 0.55,
            lookX: 0,
            bots: { aurora: [-1.72, 0.8], atom: [-0.86, 1.4], nexa: [0, 1.7], lumi: [0.86, 1.4], sage: [1.72, 0.8] },
            core: [1.25, H / 2 + 1.05, -0.3],
            hub: [-1.55, H / 2 + 1.05, -0.3],
            need: [2.55, 3.7],
          }
        : {
            scale: 1,
            S: new THREE.Vector3(0, 0.35, 0),
            floor: -1.45,
            lookY: 0.2,
            lookX: 0.45,
            bots: { aurora: [-4.4, -0.2], atom: [-2.95, 1.75], nexa: [2.95, 1.75], lumi: [4.3, -0.1], sage: [5.55, -1.5] },
            core: [W / 2 + 0.95, H / 2 + 0.15, -0.4],
            hub: [-W / 2 - 1.25, H / 2 + 0.15, -0.4],
            need: [6.0, 3.85],
          };
      const fitDist = (asp: number) => {
        const t = Math.tan(THREE.MathUtils.degToRad(20));
        return Math.max(L.need[0] / (t * asp), L.need[1] / t, portrait ? 9 : 8.2);
      };
      const cam = { az: -0.2, el: 0.15, dist: fitDist(aspect), tx: L.lookX, ty: L.lookY, tz: 0 };
      (scene.fog as THREE.FogExp2).density = 0.5 / cam.dist;
      const target = new THREE.Vector3();

      // ---------- canvas helpers ----------
      const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
        const c = document.createElement("canvas");
        c.width = Math.max(2, Math.round(w));
        c.height = Math.max(2, Math.round(h));
        const g = c.getContext("2d");
        if (g) draw(g, c.width, c.height);
        const texture = keep(new THREE.CanvasTexture(c));
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        return texture;
      };
      const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
        g.beginPath();
        g.roundRect(x, y, w, h, r);
      };
      const bar = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) => {
        rr(g, x, y, w, h, h / 2);
        g.fillStyle = color;
        g.fill();
      };
      const dot = (g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => {
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fillStyle = color;
        g.fill();
      };
      const text = (g: CanvasRenderingContext2D, value: string, x: number, y: number, color: string, weight: number, px: number) => {
        g.fillStyle = color;
        g.font = font(weight, px);
        g.fillText(value, x, y);
      };

      // ---------- environment ----------
      const grid = new THREE.GridHelper(80, 160, glow(C.brand, 0.75), glow(C.deep, 0.5));
      const gridMat = grid.material as THREE.LineBasicMaterial;
      gridMat.transparent = true;
      gridMat.opacity = 0.26;
      gridMat.depthWrite = false;
      grid.position.y = L.floor;
      scene.add(grid);
      keep(grid.geometry);
      keep(gridMat);

      const poolTex = canvasTex(256, 160, (g, w, h) => {
        const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        r.addColorStop(0, "rgba(89,255,241,.5)");
        r.addColorStop(1, "rgba(89,255,241,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, w, h);
      });
      const pool = new THREE.Mesh(keep(new THREE.PlaneGeometry(16, 10)), basic({ map: poolTex, blending: THREE.AdditiveBlending, opacity: 0.18 }));
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(0, L.floor + 0.01, 0.5);
      scene.add(pool);
      const back = new THREE.Mesh(keep(new THREE.PlaneGeometry(22, 13)), basic({ map: poolTex, blending: THREE.AdditiveBlending, opacity: 0.035, fog: false }));
      back.position.set(0, L.S.y + 0.4, -4);
      scene.add(back);

      const starCount = low ? 350 : 800;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i += 1) {
        const r = 22 + rand() * 18;
        const t = rand() * Math.PI * 2;
        const p = Math.acos(rand() * 1.6 - 0.6);
        starPos.set([r * Math.sin(p) * Math.cos(t), r * Math.cos(p) * 0.8 + 4, -Math.abs(r * Math.sin(p) * Math.sin(t))], i * 3);
      }
      const starGeo = keep(new THREE.BufferGeometry());
      starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
      const stars = new THREE.Points(
        starGeo,
        keep(new THREE.PointsMaterial({ color: 0xbff7f3, size: 0.09, transparent: true, opacity: 0.7, fog: false, depthWrite: false }))
      );
      scene.add(stars);

      // ---------- the stage group (screen + everything attached to it) ----------
      const stage = new THREE.Group();
      stage.position.copy(L.S);
      stage.scale.setScalar(L.scale);
      scene.add(stage);
      const toLocal = (nx: number, ny: number) => new THREE.Vector3(-W / 2 + nx * W, H / 2 - ny * H, 0);

      type BlockType = "sidebar" | "topbar" | "title" | "kpi" | "chart" | "side1" | "table" | "side2";
      const kpiW = (0.985 - 0.175 - 5 * 0.008) / 6;
      const BLOCKS: [BlockType, number, number, number, number, number][] = [
        ["sidebar", 0, 0, 0.155, 1, 0],
        ["topbar", 0.155, 0, 1, 0.062, 0],
        ["title", 0.175, 0.09, 0.56, 0.165, 0],
        ...[0, 1, 2, 3, 4, 5].map((i): [BlockType, number, number, number, number, number] => {
          const x = 0.175 + i * (kpiW + 0.008);
          return ["kpi", x, 0.195, x + kpiW, 0.335, i];
        }),
        ["chart", 0.175, 0.35, 0.835, 0.61, 0],
        ["side1", 0.845, 0.35, 0.985, 0.61, 0],
        ["table", 0.175, 0.625, 0.835, 0.97, 0],
        ["side2", 0.845, 0.625, 0.985, 0.97, 0],
      ];
      const PX = 300; // canvas pixels per world unit for UI textures
      const ink = "#0f1720";
      const mute = "#8b96a3";
      const lineC = "#e4eaee";
      const brand = "#0E9F98";
      const card = (g: CanvasRenderingContext2D, w: number, h: number) => {
        rr(g, 1, 1, w - 2, h - 2, 14);
        g.fillStyle = "#fff";
        g.fill();
        g.strokeStyle = lineC;
        g.lineWidth = 2;
        g.stroke();
      };
      const DRAW: Record<BlockType, (g: CanvasRenderingContext2D, w: number, h: number, i: number) => void> = {
        sidebar(g, w, h) {
          g.fillStyle = "#fff";
          g.fillRect(0, 0, w, h);
          g.fillStyle = lineC;
          g.fillRect(w - 2, 0, 2, h);
          rr(g, 20, 20, 38, 38, 10);
          g.fillStyle = brand;
          g.fill();
          text(g, "Helpdesk AI", 68, 38, ink, 700, 15);
          bar(g, 68, 47, 60, 7, mute);
          const nav = ["Overview", "Inbox", "AI agent", "Knowledge", "Channels", "Reports", "Team", "Settings"];
          nav.forEach((label, i) => {
            const y = 110 + i * 54 + (i > 4 ? 30 : 0);
            if (i === 0) {
              rr(g, 12, y - 20, w - 26, 40, 9);
              g.fillStyle = "#e3f7f5";
              g.fill();
            }
            dot(g, 32, y, 8, i === 0 ? brand : "#c7d2da");
            text(g, label, 52, y + 5, i === 0 ? "#0b7f79" : "#6b7884", 600, 14);
          });
        },
        topbar(g, w, h) {
          g.fillStyle = "#fff";
          g.fillRect(0, 0, w, h);
          g.fillStyle = lineC;
          g.fillRect(0, h - 2, w, 2);
          rr(g, 30, h / 2 - 17, 420, 34, 17);
          g.strokeStyle = "#d6dfe5";
          g.lineWidth = 2;
          g.stroke();
          text(g, "Search tickets, customers…", 58, h / 2 + 5, "#9aa6b0", 500, 14);
          dot(g, w - 210, h / 2, 13, "#eef3f5");
          dot(g, w - 150, h / 2, 17, brand);
          bar(g, w - 122, h / 2 - 11, 80, 10, ink);
          bar(g, w - 122, h / 2 + 4, 56, 8, mute);
        },
        title(g, w) {
          text(g, "Support AI · Overview", 4, 34, ink, 700, 30);
          text(g, "Live view of tickets answered by AI and by your team", 4, 60, mute, 500, 14);
          bar(g, 4, 70, w * 0.1, 3, "transparent");
        },
        kpi(g, w, h, i) {
          card(g, w, h);
          const [value, label, color] = KPI[i];
          rr(g, 14, 14, 30, 30, 8);
          g.fillStyle = `${color}26`;
          g.fill();
          dot(g, 29, 29, 7, color);
          text(g, label, 52, 34, mute, 600, 13);
          text(g, value, 14, 88, ink, 700, 32);
          bar(g, 14, h - 24, 38, 8, i === 1 || i === 5 ? "#F59E0B" : "#22C55E");
          bar(g, 58, h - 24, w * 0.32, 8, "#c9d3dc");
        },
        chart(g, w, h) {
          card(g, w, h);
          text(g, "Tickets handled: AI vs your team", 22, 36, ink, 600, 17);
          dot(g, w - 210, 31, 6, "#2bd4c8");
          text(g, "AI agent", w - 198, 36, mute, 600, 13);
          dot(g, w - 110, 31, 6, "#c7d0d9");
          text(g, "Team", w - 98, 36, mute, 600, 13);
          const x0 = 46;
          const y0 = h - 34;
          const cw = w - 70;
          const ch = h - 96;
          g.strokeStyle = "#edf2f5";
          g.lineWidth = 2;
          for (let k = 0; k <= 4; k += 1) {
            g.beginPath();
            g.moveTo(x0, y0 - (k * ch) / 4);
            g.lineTo(x0 + cw, y0 - (k * ch) / 4);
            g.stroke();
          }
          const n = 14;
          const gw = cw / n;
          for (let k = 0; k < n; k += 1) {
            const total = 0.78 + 0.18 * Math.abs(Math.sin(k * 1.3));
            const ai = total * Math.min(0.68, 0.05 + k * 0.055);
            const bw = gw * 0.56;
            const x = x0 + k * gw + gw * 0.22;
            rr(g, x, y0 - total * ch, bw, (total - ai) * ch, 3);
            g.fillStyle = "#c7d0d9";
            g.fill();
            rr(g, x, y0 - ai * ch, bw, ai * ch, 3);
            g.fillStyle = "#2bd4c8";
            g.fill();
          }
        },
        side1(g, w, h) {
          card(g, w, h);
          text(g, "Top questions", 16, 30, ink, 700, 14);
          QUESTIONS.forEach(([q, count], k) => {
            const y = 58 + k * 46;
            rr(g, 14, y, w - 28, 36, 8);
            g.fillStyle = "#f3faf9";
            g.fill();
            text(g, q.length > 15 ? `${q.slice(0, 14)}…` : q, 22, y + 23, "#3d4a55", 600, 11);
            rr(g, w - 58, y + 9, 38, 18, 9);
            g.fillStyle = brand;
            g.fill();
            text(g, `×${count}`, w - 52, y + 22, "#fff", 700, 11);
          });
          bar(g, 16, h - 26, w * 0.5, 8, "#d5dde3");
        },
        table(g, w, h) {
          card(g, w, h);
          text(g, "Live tickets", 22, 36, ink, 600, 17);
          g.fillStyle = "#f4f7f9";
          g.fillRect(14, 54, w - 28, 30);
          const cols = [0.03, 0.14, 0.52, 0.72, 0.88];
          ["ID", "Question", "Status", "Reply time", "Channel"].forEach((label, i) => text(g, label, 14 + cols[i] * (w - 28), 74, "#7d8a95", 700, 12));
          TICKETS.forEach(([id, question, ai], r) => {
            const y = 108 + r * 32;
            text(g, id, 14 + cols[0] * (w - 28), y + 5, "#7d8a95", 600, 13);
            text(g, question, 14 + cols[1] * (w - 28), y + 5, "#33414c", 600, 13);
            const px = 14 + cols[2] * (w - 28);
            rr(g, px, y - 9, ai ? 96 : 88, 22, 11);
            g.fillStyle = ai ? "#dcfce7" : "#fef3c7";
            g.fill();
            text(g, ai ? "AI answered" : "Handed off", px + 10, y + 6, ai ? "#15803d" : "#b45309", 700, 11);
            text(g, ai ? `${2 + ((r * 7) % 9)}s` : `${8 + r} min`, 14 + cols[3] * (w - 28), y + 5, "#7d8a95", 600, 13);
            text(g, r % 3 === 1 ? "Email" : "Chat", 14 + cols[4] * (w - 28), y + 5, "#7d8a95", 600, 13);
          });
        },
        side2(g, w, h) {
          card(g, w, h);
          text(g, "Resolved by", 16, 30, ink, 700, 14);
          const cx = w / 2;
          const cy = 118;
          const r = 50;
          g.lineWidth = 18;
          ([
            [0, 0.62, "#2bd4c8"],
            [0.62, 1, "#c7d0d9"],
          ] as [number, number, string][]).forEach(([a, b, color]) => {
            g.beginPath();
            g.arc(cx, cy, r, -Math.PI / 2 + a * Math.PI * 2, -Math.PI / 2 + b * Math.PI * 2);
            g.strokeStyle = color;
            g.stroke();
          });
          g.textAlign = "center";
          text(g, "62%", cx, cy + 8, ink, 800, 22);
          g.textAlign = "left";
          dot(g, 24, 206, 5, "#2bd4c8");
          text(g, "AI agent", 36, 211, "#4d5a65", 600, 12);
          dot(g, 24, 234, 5, "#c7d0d9");
          text(g, "Your team", 36, 239, "#4d5a65", 600, 12);
        },
      };

      // blueprint wireframe (frame + every block), drawn progressively
      const linePts: THREE.Vector3[] = [];
      const rect = (x0: number, y0: number, x1: number, y1: number) => {
        const a = toLocal(x0, y0);
        const b = toLocal(x1, y0);
        const c = toLocal(x1, y1);
        const d = toLocal(x0, y1);
        linePts.push(a, b, b, c, c, d, d, a);
      };
      rect(0, 0, 1, 1);
      BLOCKS.forEach((b) => rect(b[1], b[2], b[3], b[4]));
      BLOCKS.filter((b) => b[0] === "kpi").forEach((b) => {
        const s = (b[3] - b[1]) * 0.2;
        rect(b[1] + 0.012, b[2] + 0.02, b[1] + 0.012 + s * 0.8, b[2] + 0.02 + s * 1.2);
      });
      const lineGeo = keep(new THREE.BufferGeometry().setFromPoints(linePts));
      const lineMat = keep(new THREE.LineBasicMaterial({ color: glow(C.brand, 1.8), transparent: true, opacity: 1, depthWrite: false }));
      const wire = new THREE.LineSegments(lineGeo, lineMat);
      wire.position.z = 0.03;
      wire.renderOrder = 6;
      stage.add(wire);
      const wireCount = linePts.length;
      lineGeo.setDrawRange(0, 0);

      const guidePts: THREE.Vector3[] = [];
      [0.155, 0.175, 0.835, 0.845, 0.985].forEach((x) => guidePts.push(toLocal(x, -0.12), toLocal(x, 1.12)));
      [0.062, 0.195, 0.335, 0.35, 0.61, 0.625].forEach((y) => guidePts.push(toLocal(-0.08, y), toLocal(1.08, y)));
      const guideMat = keep(new THREE.LineBasicMaterial({ color: glow(C.deep, 1.3), transparent: true, opacity: 0, depthWrite: false }));
      const guides = new THREE.LineSegments(keep(new THREE.BufferGeometry().setFromPoints(guidePts)), guideMat);
      guides.position.z = 0.02;
      guides.renderOrder = 6;
      stage.add(guides);

      const bpGrid = new THREE.Mesh(
        keep(new THREE.PlaneGeometry(W + 1.4, H + 1.4)),
        basic({
          map: canvasTex(1024, 768, (g, w, h) => {
            g.clearRect(0, 0, w, h);
            for (let x = 0; x <= w; x += 16) {
              g.fillStyle = x % 80 === 0 ? "rgba(89,255,241,.4)" : "rgba(89,255,241,.12)";
              g.fillRect(x, 0, 1.5, h);
            }
            for (let y = 0; y <= h; y += 16) {
              g.fillStyle = y % 80 === 0 ? "rgba(89,255,241,.4)" : "rgba(89,255,241,.12)";
              g.fillRect(0, y, w, 1.5);
            }
            const m = g.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.62);
            m.addColorStop(0, "rgba(0,0,0,0)");
            m.addColorStop(1, "rgba(0,0,0,1)");
            g.globalCompositeOperation = "destination-out";
            g.fillStyle = m;
            g.fillRect(0, 0, w, h);
          }),
          blending: THREE.AdditiveBlending,
          opacity: 0,
        })
      );
      bpGrid.position.z = -0.04;
      stage.add(bpGrid);

      const page = new THREE.Mesh(keep(new THREE.PlaneGeometry(W, H)), basic({ color: new THREE.Color(0xf3f6f8).multiplyScalar(0.8), opacity: 0 }));
      page.renderOrder = 2;
      stage.add(page);
      const TOKEN_COLORS = [C.deep, C.brand, C.violet, C.green, C.gold, C.sky];
      const blocks = BLOCKS.map(([type, x0, y0, x1, y1, i], k) => {
        const w = (x1 - x0) * W;
        const h = (y1 - y0) * H;
        const center = toLocal((x0 + x1) / 2, (y0 + y1) / 2);
        const geo = keep(new THREE.PlaneGeometry(w, h));
        const tokenMat = basic({ color: glow(TOKEN_COLORS[k % TOKEN_COLORS.length], 0.9), opacity: 0, blending: THREE.AdditiveBlending });
        const token = new THREE.Mesh(geo, tokenMat);
        token.position.set(center.x, center.y, 0.006);
        token.renderOrder = 3;
        stage.add(token);
        const uiMat = basic({
          map: canvasTex(w * PX, h * PX, (g, cw, ch) => DRAW[type](g, cw, ch, i)),
          color: new THREE.Color(0.8, 0.8, 0.8),
          opacity: 0,
        });
        const ui = new THREE.Mesh(geo, uiMat);
        ui.position.set(center.x, center.y, 0.012);
        ui.renderOrder = 4;
        stage.add(ui);
        return { type, token, tokenMat, ui, uiMat, center, top: y0, corner: toLocal(x1, y0) };
      });

      // device bezel for the live product
      const bezelMat = keep(new THREE.MeshStandardMaterial({ color: 0x0b1416, roughness: 0.35, metalness: 0.6, transparent: true, opacity: 0 }));
      const bezel = new THREE.Mesh(keep(new RoundedBoxGeometry(W + 0.2, H + 0.2, 0.12, 4, 0.07)), bezelMat);
      bezel.position.z = -0.075;
      bezel.visible = false;
      stage.add(bezel);
      const bezelGlowMat = keep(new THREE.LineBasicMaterial({ color: glow(C.brand, 2.2), transparent: true, opacity: 0, depthWrite: false }));
      const bezelGlow = new THREE.LineSegments(keep(new THREE.EdgesGeometry(keep(new THREE.PlaneGeometry(W + 0.2, H + 0.2)))), bezelGlowMat);
      bezelGlow.position.z = -0.01;
      stage.add(bezelGlow);
      // dark veil used on the way out, so the fly-through ends on the site's own dark background
      const veilMat = basic({ color: new THREE.Color(C.bg), opacity: 0 });
      const veil = new THREE.Mesh(keep(new THREE.PlaneGeometry(W, H)), veilMat);
      veil.position.z = 0.2;
      veil.renderOrder = 30;
      stage.add(veil);

      // ---------- problem: a cloud of support tickets ----------
      const ticketTex = [0, 1, 2, 3].map((v) =>
        canvasTex(240, 132, (g, w, h) => {
          const repeat = v !== 2;
          rr(g, 2, 2, w - 4, h - 4, 14);
          g.fillStyle = "#ffffff";
          g.fill();
          g.strokeStyle = repeat ? "#FFB547" : "#cbd5dc";
          g.lineWidth = 4;
          g.stroke();
          const q = ["Where is my order?", "Reset my password", "Invoice question", "Where is my order?"][v];
          text(g, `#48${12 + v * 3} · ${["now", "1m", "2m", "3m"][v]}`, 16, 30, "#8b96a3", 600, 15);
          text(g, q, 16, 66, "#16212a", 700, 20);
          if (repeat) {
            rr(g, 16, 84, 82, 26, 13);
            g.fillStyle = "#fff4dd";
            g.fill();
            text(g, "REPEAT", 27, 102, "#c27c00", 800, 14);
          } else {
            bar(g, 16, 92, 130, 10, "#d3dbe1");
          }
          dot(g, w - 22, 24, 7, repeat ? "#FFB547" : "#9aa6b0");
        })
      );
      const ticketGeo = keep(new THREE.PlaneGeometry(0.5, 0.275));
      const TICKET_N = low ? 18 : 30;
      const cloudC = portrait ? new THREE.Vector3(0, L.S.y + 0.25, 1.0) : new THREE.Vector3(0, 0.6, 1.0);
      const briefPos = new THREE.Vector3(0, L.S.y + (portrait ? 0 : 0.05), 0.6);
      const tickets: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[] = [];
      for (let i = 0; i < TICKET_N; i += 1) {
        const m = new THREE.Mesh(ticketGeo, basic({ map: ticketTex[i % 4], color: new THREE.Color(0.82, 0.82, 0.82), opacity: 1, side: THREE.DoubleSide }));
        const spread = portrait ? [1.45, 1.25, 0.6] : [2.8, 1.35, 0.9];
        m.position.set(
          cloudC.x + (rand() - 0.5) * 2 * spread[0],
          cloudC.y + (rand() - 0.5) * 2 * spread[1],
          cloudC.z + (rand() - 0.5) * 2 * spread[2]
        );
        m.rotation.set((rand() - 0.5) * 0.5, (rand() - 0.5) * 0.9, (rand() - 0.5) * 0.4);
        m.userData = { home: m.position.clone(), ph: rand() * 6.28 };
        m.scale.setScalar(0.0001);
        scene.add(m);
        tickets.push(m);
      }

      // research findings card the tickets collapse into
      const briefW = 1.25;
      const briefH = 1.65;
      const briefMat = basic({
        map: canvasTex(500, 660, (g, w, h) => {
          rr(g, 3, 3, w - 6, h - 6, 26);
          g.fillStyle = "rgba(14,16,10,.95)";
          g.fill();
          g.strokeStyle = "#FFD984";
          g.lineWidth = 5;
          g.stroke();
          text(g, "RESEARCH FINDINGS", 36, 66, "#FFD984", 700, 26);
          g.fillStyle = "rgba(255,217,132,.35)";
          g.fillRect(36, 86, w - 72, 2);
          text(g, "68%", 36, 190, "#ffffff", 800, 96);
          text(g, "of tickets are the same", 36, 232, "#f3ead2", 600, 24);
          text(g, "12 questions", 36, 264, "#f3ead2", 600, 24);
          QUESTIONS.forEach(([q, count], k) => {
            const y = 330 + k * 72;
            rr(g, 36, y, w - 72, 54, 12);
            g.fillStyle = "rgba(255,217,132,.1)";
            g.fill();
            text(g, q, 54, y + 35, "#f7f1e1", 600, 22);
            rr(g, w - 128, y + 13, 72, 28, 14);
            g.fillStyle = "#FFD984";
            g.fill();
            text(g, `×${count}`, w - 116, y + 34, "#3a2a00", 800, 18);
          });
        }),
        opacity: 1,
        side: THREE.DoubleSide,
      });
      const brief = new THREE.Mesh(keep(new THREE.PlaneGeometry(briefW, briefH)), briefMat);
      brief.position.copy(briefPos);
      brief.scale.setScalar(0.0001);
      scene.add(brief);

      // ---------- agents: full-body renders standing in the 3D scene ----------
      // Each image is 880x1100 with the feet about 3% above the bottom edge.
      const AGENT_H = portrait ? 1.85 : 2.6;
      const FEET = 0.032;
      const shadowTex = canvasTex(128, 64, (g, w, h) => {
        const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        r.addColorStop(0, "rgba(0,0,0,.85)");
        r.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, w, h);
      });
      const ringGeo = keep(new THREE.RingGeometry(0.3, 0.44, 56));
      const agentMat = (tex: THREE.Texture | null, col: number) =>
        keep(
          new THREE.ShaderMaterial({
            uniforms: {
              map: { value: tex },
              reveal: { value: 0 },
              edge: { value: glow(col, 1) },
              bright: { value: 0.86 },
              opacity: { value: 1 },
              time: { value: 0 },
            },
            vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
            fragmentShader: `uniform sampler2D map; uniform float reveal, bright, opacity, time; uniform vec3 edge; varying vec2 vUv;
              void main() {
                float line = reveal * 1.12 - 0.06;
                if (vUv.y > line) discard;
                vec4 c = texture2D(map, vUv);
                float band = 1.0 - smoothstep(0.0, 0.08, line - vUv.y);
                float scan = 0.65 + 0.35 * step(0.5, fract(vUv.y * 170.0 - time * 3.0));
                vec3 col = c.rgb * bright + edge * band * scan * 1.6;
                float a = c.a * opacity * mix(1.0, scan, band);
                if (a < 0.02) discard;
                gl_FragColor = vec4(col, a);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
              }`,
            transparent: true,
            depthWrite: false,
          })
        );
      type Bot = {
        group: THREE.Group;
        mat: THREE.ShaderMaterial;
        plane: THREE.Mesh;
        shadowM: THREE.MeshBasicMaterial;
        ringM: THREE.MeshBasicMaterial;
        ph: number;
        side: number;
        name: string;
        css: string;
      };
      const bots = {} as Record<AgentId, Bot>;
      AGENTS.forEach((agent, i) => {
        const tex = agentTex[i];
        if (tex) {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;
        }
        const img = tex?.image as { width?: number; height?: number } | undefined;
        const imgAspect = img?.width && img?.height ? img.width / img.height : 880 / 1100;
        const group = new THREE.Group();
        const [x, z] = L.bots[agent.id];
        group.position.set(x, L.floor, z);
        const geo = keep(new THREE.PlaneGeometry(AGENT_H * imgAspect, AGENT_H));
        geo.translate(0, AGENT_H / 2 - AGENT_H * FEET, 0);
        const mat = agentMat(tex, agent.color);
        const plane = new THREE.Mesh(geo, mat);
        plane.visible = Boolean(tex);
        plane.renderOrder = 20;
        group.add(plane);
        const shadowM = basic({ map: shadowTex, opacity: 0 });
        const shadow = new THREE.Mesh(keep(new THREE.PlaneGeometry(1.15, 0.45)), shadowM);
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.y = 0.012;
        group.add(shadow);
        const ringM = basic({ color: glow(agent.color, 2.2), opacity: 0, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
        const ring = new THREE.Mesh(ringGeo, ringM);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.02;
        group.add(ring);
        scene.add(group);
        bots[agent.id] = { group, mat, plane, shadowM, ringM, ph: rand() * 6.28, side: x < 0 ? 1 : -1, name: agent.name, css: agent.css };
      });
      const headPos = (b: Bot) => b.group.position.clone().add(new THREE.Vector3(b.side * 0.04, AGENT_H * 0.86, 0.1));
      const handPos = (b: Bot) => b.group.position.clone().add(new THREE.Vector3(b.side * 0.3, AGENT_H * 0.55, 0.2));

      // research scan beam
      const beamGeo = keep(new THREE.ConeGeometry(0.75, 2.6, 32, 1, true));
      beamGeo.translate(0, -1.3, 0);
      beamGeo.rotateX(-Math.PI / 2);
      const beamMat = basic({ color: glow(C.gold, 1.3), opacity: 0, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      scene.add(beam);

      // ---------- design tokens: palette swatches + "Aa" ----------
      const swGeo = keep(new RoundedBoxGeometry(0.2, 0.2, 0.04, 2, 0.04));
      const swatches = TOKEN_COLORS.map((col) => {
        const m = new THREE.Mesh(swGeo, glowMat(col, 1.25));
        m.scale.setScalar(0.0001);
        scene.add(m);
        return m;
      });
      const spriteFromText = (
        value: string,
        { color = "#ffffff", size = 64, weight = 700, w = 256, h = 128, mono = false }: { color?: string; size?: number; weight?: number; w?: number; h?: number; mono?: boolean } = {}
      ) => {
        const tex = canvasTex(w, h, (g, cw, ch) => {
          g.fillStyle = color;
          g.font = mono ? `${weight} ${size}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` : font(weight, size);
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(value, cw / 2, ch / 2);
        });
        const mat = keep(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, color: new THREE.Color(1.6, 1.6, 1.6) }));
        const sprite = new THREE.Sprite(mat);
        sprite.scale.set((w / 256) * 0.6, (h / 256) * 0.6, 1);
        scene.add(sprite);
        return sprite;
      };
      const typeSprite = spriteFromText("Aa", { color: "#bffcf6", size: 92 });

      // ---------- code stream ----------
      const PN = low ? 220 : 520;
      const pGeo = keep(new THREE.BufferGeometry());
      const pPos = new Float32Array(PN * 3);
      const pData: { off: number; sp: number; end: THREE.Vector3; lift: number; jit: number }[] = [];
      for (let i = 0; i < PN; i += 1) {
        pData.push({
          off: rand(),
          sp: 0.55 + rand() * 0.6,
          end: new THREE.Vector3((rand() - 0.5) * W * 0.95, (rand() - 0.5) * H * 0.95, 0.05),
          lift: 0.6 + rand() * 1.4,
          jit: (rand() - 0.5) * 0.6,
        });
      }
      pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
      const dotTex = canvasTex(64, 64, (g, w, h) => {
        const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        r.addColorStop(0, "rgba(255,255,255,1)");
        r.addColorStop(0.35, "rgba(255,255,255,.6)");
        r.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, w, h);
      });
      const pMat = keep(new THREE.PointsMaterial({ color: glow(C.pink, 2.0), size: 0.09, map: dotTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      const particles = new THREE.Points(pGeo, pMat);
      particles.frustumCulled = false;
      scene.add(particles);
      const glyphs = ["</>", "{ }", "=>", "agent()", "RAG", "API", "200 OK", "deploy"].map((value) =>
        spriteFromText(value, { color: "#ffb8ff", size: 52, mono: true, w: 320 })
      );
      glyphs.forEach((sprite, i) => {
        sprite.userData = { off: i / glyphs.length, side: rand() - 0.5 };
      });

      // ---------- AI core + integrations hub + API tubes ----------
      const core = new THREE.Group();
      core.position.set(...L.core);
      stage.add(core);
      const coreBall = new THREE.Mesh(keep(new THREE.SphereGeometry(0.2, 24, 18)), glowMat(C.brand, 3.2));
      core.add(coreBall);
      const icoWire = new THREE.LineSegments(
        keep(new THREE.EdgesGeometry(keep(new THREE.IcosahedronGeometry(0.44, 1)))),
        keep(new THREE.LineBasicMaterial({ color: glow(C.brand, 1.8), transparent: true, opacity: 0.95 }))
      );
      core.add(icoWire);
      const orbits = [0.62, 0.72].map((r, i) => {
        const o = new THREE.Mesh(keep(new THREE.TorusGeometry(r, 0.008, 6, 80)), glowMat(i ? C.pink : C.brand, 2));
        o.rotation.set(1.2 + i * 0.6, i * 0.8, 0);
        core.add(o);
        return o;
      });
      core.scale.setScalar(0.0001);

      const hub = new THREE.Group();
      hub.position.set(...L.hub);
      stage.add(hub);
      const cubeBody = keep(new RoundedBoxGeometry(0.4, 0.4, 0.4, 3, 0.07));
      const cubeEdges = keep(new THREE.EdgesGeometry(keep(new THREE.BoxGeometry(0.44, 0.44, 0.44))));
      const glassM = keep(new THREE.MeshStandardMaterial({ color: 0x14282b, roughness: 0.25, metalness: 0.4, transparent: true, opacity: 0.85 }));
      const hubColors = [C.brand, C.pink, C.violet];
      const hubBlocks = [-0.66, 0, 0.66].map((x, i) => {
        const g = new THREE.Group();
        g.position.x = x;
        g.add(new THREE.Mesh(cubeBody, glassM));
        g.add(new THREE.LineSegments(cubeEdges, keep(new THREE.LineBasicMaterial({ color: glow(hubColors[i], 2.2) }))));
        const inner = new THREE.Mesh(keep(new THREE.BoxGeometry(0.11, 0.11, 0.11)), glowMat(hubColors[i], 3));
        g.add(inner);
        g.scale.setScalar(0.0001);
        hub.add(g);
        return { g, inner };
      });
      const hubLinks = [-0.33, 0.33].map((x) => {
        const l = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 10)), glowMat(C.brand, 2.2));
        l.rotation.z = Math.PI / 2;
        l.position.x = x;
        l.scale.setScalar(0.0001);
        hub.add(l);
        return l;
      });

      const tubeFrom = (a: THREE.Vector3, b: THREE.Vector3, col: number) => {
        const mid = a.clone().lerp(b, 0.5);
        mid.y += 0.35;
        mid.z += 0.25;
        const curve = new THREE.CatmullRomCurve3([a, mid, b]);
        const geo = keep(new THREE.TubeGeometry(curve, 48, 0.016, 6, false));
        const mesh = new THREE.Mesh(geo, glowMat(col, 2));
        geo.setDrawRange(0, 0);
        stage.add(mesh);
        const pulses = [0, 1, 2].map(() => {
          const p = new THREE.Mesh(keep(new THREE.SphereGeometry(0.04, 10, 8)), glowMat(0xffffff, 3));
          p.visible = false;
          stage.add(p);
          return p;
        });
        return { curve, geo, pulses, total: geo.index ? geo.index.count : 0 };
      };
      const tubes = [
        tubeFrom(new THREE.Vector3(W / 2 - 0.15, H / 2, 0), new THREE.Vector3(L.core[0] - 0.45, L.core[1], L.core[2]), C.brand),
        tubeFrom(new THREE.Vector3(-W / 2 + 0.15, H / 2, 0), new THREE.Vector3(L.hub[0] + 0.88, L.hub[1], L.hub[2]), C.pink),
      ];

      // ---------- QA scan + checks ----------
      const scanMat = basic({ color: glow(C.sky, 2), opacity: 0, blending: THREE.AdditiveBlending });
      const scan = new THREE.Mesh(keep(new THREE.PlaneGeometry(W + 0.3, 0.05)), scanMat);
      scan.position.z = 0.08;
      scan.renderOrder = 13;
      stage.add(scan);
      const scanTrailMat = basic({
        map: canvasTex(8, 128, (g, w, h) => {
          const lg = g.createLinearGradient(0, 0, 0, h);
          lg.addColorStop(0, "rgba(102,216,255,0)");
          lg.addColorStop(1, "rgba(102,216,255,.45)");
          g.fillStyle = lg;
          g.fillRect(0, 0, w, h);
        }),
        opacity: 0,
        blending: THREE.AdditiveBlending,
      });
      const scanTrail = new THREE.Mesh(keep(new THREE.PlaneGeometry(W + 0.3, 0.5)), scanTrailMat);
      scanTrail.position.z = 0.075;
      scanTrail.renderOrder = 12;
      stage.add(scanTrail);
      const checkTex = canvasTex(96, 96, (g) => {
        dot(g, 48, 48, 42, "#22c55e");
        g.strokeStyle = "#fff";
        g.lineWidth = 10;
        g.lineCap = "round";
        g.lineJoin = "round";
        g.beginPath();
        g.moveTo(28, 50);
        g.lineTo(42, 64);
        g.lineTo(68, 34);
        g.stroke();
      });
      const checks = blocks
        .filter((b) => b.type !== "title")
        .map((b) => {
          const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: checkTex, transparent: true, depthWrite: false, opacity: 1 })));
          s.position.set(b.corner.x - 0.12, b.corner.y - 0.12, 0.1);
          s.renderOrder = 14;
          s.scale.setScalar(0.0001);
          stage.add(s);
          s.userData.top = b.top;
          return s;
        });

      // ---------- launch: the live chat widget pops out of the screen ----------
      const chatW = 1.3;
      const chatH = 1.12;
      const chatMat = basic({
        map: canvasTex(520, 448, (g, w, h) => {
          rr(g, 3, 3, w - 6, h - 6, 26);
          g.fillStyle = "#ffffff";
          g.fill();
          g.strokeStyle = "#B896FF";
          g.lineWidth = 5;
          g.stroke();
          rr(g, 3, 3, w - 6, 74, 26);
          g.fillStyle = "#f5f1ff";
          g.fill();
          text(g, "Support chat", 30, 50, "#1c1530", 700, 24);
          dot(g, w - 140, 42, 7, "#22C55E");
          text(g, "Live", w - 124, 50, "#15803d", 700, 20);
          rr(g, w - 290, 110, 260, 54, 18);
          g.fillStyle = "#ece9f3";
          g.fill();
          text(g, "Where is my order?", w - 270, 145, "#1c1530", 600, 21);
          rr(g, 28, 190, 380, 96, 18);
          g.fillStyle = "#0E9F98";
          g.fill();
          text(g, "It ships today. Tracking", 48, 228, "#ffffff", 600, 21);
          text(g, "is in your inbox.", 48, 262, "#ffffff", 600, 21);
          text(g, "Answered by AI in 2s", 30, 320, "#7c7293", 600, 17);
          rr(g, 28, h - 84, w - 56, 54, 27);
          g.strokeStyle = "#ddd6ee";
          g.lineWidth = 3;
          g.stroke();
          text(g, "Type a message…", 54, h - 49, "#a49bbb", 500, 19);
        }),
        opacity: 0,
        side: THREE.DoubleSide,
      });
      const chat = new THREE.Mesh(keep(new THREE.PlaneGeometry(chatW, chatH)), chatMat);
      const chatHome = toLocal(0.86, 0.78);
      chat.position.set(chatHome.x, chatHome.y, 0.1);
      chat.renderOrder = 16;
      chat.scale.setScalar(0.0001);
      stage.add(chat);

      // ---------- HTML tags that follow 3D points ----------
      type Tag = { el: HTMLDivElement; getPos: () => THREE.Vector3; on: boolean };
      const tags: Tag[] = [];
      const addTag = (html: string, getPos: () => THREE.Vector3, cls = "") => {
        const el = document.createElement("div");
        el.className = `xb-tag ${cls}`;
        el.innerHTML = html;
        tagsEl.appendChild(el);
        const tag: Tag = { el, getPos, on: false };
        tags.push(tag);
        return tag;
      };
      const botTag = (id: AgentId) => {
        const b = bots[id];
        const role = AGENTS.find((a) => a.id === id)?.role ?? "";
        const tag = addTag(`<span class="dot" style="--c:${b.css}"></span>${b.name} <small>${role}</small>`, () =>
          b.group.position.clone().add(new THREE.Vector3(0, AGENT_H * 0.96 + 0.08, 0))
        );
        tag.el.style.setProperty("--c", b.css);
        return tag;
      };
      const counterTag = addTag(
        `<span class="dot live" style="--c:#ff786e"></span><span data-count>0</span>&nbsp;tickets a day`,
        () => cloudC.clone().add(new THREE.Vector3(0, portrait ? 1.45 : 1.6, 0)),
        "is-bad"
      );
      const counterEl = counterTag.el.querySelector<HTMLSpanElement>("[data-count]");
      const TG = {
        aurora: botTag("aurora"),
        atom: botTag("atom"),
        nexa: botTag("nexa"),
        lumi: botTag("lumi"),
        sage: botTag("sage"),
        counter: counterTag,
        brief: addTag("Tickets → findings", () => briefPos.clone().add(new THREE.Vector3(0, briefH / 2 + 0.25, 0)), "is-soft"),
        ai: addTag(`<span class="dot" style="--c:#59fff1"></span>AI support agent`, () => stage.localToWorld(new THREE.Vector3(L.core[0], L.core[1] - 0.8, L.core[2])), "is-obj"),
        hub: addTag(`<span class="dot" style="--c:#f06bff"></span>Helpdesk · Chat · Email`, () => stage.localToWorld(new THREE.Vector3(L.hub[0], L.hub[1] - 0.45, L.hub[2])), "is-obj"),
        api: addTag("API", () => stage.localToWorld(tubes[0].curve.getPointAt(0.5).add(new THREE.Vector3(0, 0.22, 0))), "is-soft"),
        tests: addTag(`<span class="tick">✓</span> 1,000 / 1,000 tickets passed`, () => bots.lumi.group.position.clone().add(new THREE.Vector3(0, AGENT_H + 0.5, 0)), "is-good"),
        live: addTag(`<span class="dot live" style="--c:#3ddc97"></span>Live on chat + email`, () => stage.localToWorld(new THREE.Vector3(0, H / 2 + 0.38, 0)), "is-good"),
        result: addTag(`<b>60%</b> less manual work`, () => stage.localToWorld(new THREE.Vector3(0, H / 2 + 0.5, 0)), "is-result"),
      };
      const showTag = (tag: Tag, on: boolean) => {
        if (tag.on === on) return;
        tag.on = on;
        tag.el.classList.toggle("on", on);
      };
      // Tags are shown from the timeline time (not one-off callbacks), so seeking either way is exact.
      const tagWindows: [Tag, number, number][] = [];
      const showBetween = (tag: Tag, from: number, to: number) => tagWindows.push([tag, from, to]);
      const botTags: [AgentId, Tag][] = AGENTS.map((a) => [a.id, TG[a.id]]);

      // ---------- host caption, steps ----------
      const stepEls = Array.from(stepsEl.querySelectorAll("li"));
      const stepFills = stepEls.map((li) => li.querySelector("b") as HTMLElement);
      const S = { code: 0, api: 0, scanning: 0, beam: 0, wire: 0, stage: -1 };
      let typedStage = -1;
      let typedCount = -1;
      const setHost = (agent: AgentId | null) => {
        const info = agent ? AGENTS.find((a) => a.id === agent) : null;
        if (info) {
          avatarEl.classList.add("is-agent");
          avatarEl.style.backgroundImage = `url(/agents/final/${info.id}-final.webp?v=${ASSET_VERSION})`;
          avatarEl.style.setProperty("--c", info.css);
          nameEl.innerHTML = `${info.name}<small>${info.role}</small>`;
        } else {
          avatarEl.classList.remove("is-agent");
          avatarEl.style.backgroundImage = "";
          avatarEl.style.setProperty("--c", "#59FFF1");
          nameEl.innerHTML = `Exilence<small>AI team</small>`;
        }
      };
      const setStage = (i: number) => {
        S.stage = i;
        stepEls.forEach((li, k) => {
          li.classList.toggle("active", k === i);
          li.classList.toggle("done", k < i);
        });
        setHost(STAGES[i].agent);
        botTags.forEach(([id, tag]) => tag.el.classList.toggle("active", STAGES[i].agent === id));
      };
      setHost(null);

      scene.updateMatrixWorld(true);

      // ---------- timeline ----------
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
      tl.to(cam, { az: 0.12, el: 0.1, duration: T.fly, ease: "sine.inOut" }, 0);
      {
        // open close on the ticket cloud, pull back to the full stage as Aurora arrives
        const D = cam.dist;
        tl.fromTo(
          cam,
          { dist: D * (portrait ? 0.5 : 0.46), tx: cloudC.x, ty: cloudC.y, tz: cloudC.z },
          { dist: D, tx: L.lookX, ty: L.lookY, tz: 0, duration: 1.5, ease: "power2.inOut", immediateRender: true },
          T.research - 0.5
        );
      }

      const botIn = (id: AgentId, t: number) => {
        const b = bots[id];
        tl.to(b.mat.uniforms.reveal, { value: 1, duration: 0.85, ease: "power1.inOut" }, t);
        tl.to(b.shadowM, { opacity: 0.7, duration: 0.5 }, t);
        tl.to(b.ringM, { opacity: 0.45, duration: 0.5 }, t + 0.1);
        showBetween(TG[id], t + 0.35, T.fly);
      };
      const armUp = (id: AgentId, t: number, d = 0.9) => {
        const b = bots[id];
        tl.to(b.mat.uniforms.bright, { value: 0.96, duration: 0.3 }, t);
        tl.to(b.ringM, { opacity: 0.95, duration: 0.3 }, t);
        tl.to(b.mat.uniforms.bright, { value: 0.86, duration: 0.4 }, t + d);
        tl.to(b.ringM, { opacity: 0.45, duration: 0.4 }, t + d);
      };

      // 0. problem: tickets flood in and the counter climbs
      const pt0 = T.problem;
      tickets.forEach((m, i) => tl.to(m.scale, { x: 1, y: 1, z: 1, duration: 0.35, ease: "back.out(2)" }, pt0 + 0.1 + i * (1.0 / TICKET_N)));
      showBetween(TG.counter, pt0 + 0.25, T.research + 1.1);
      const counter = { v: 0 };
      tl.to(
        counter,
        {
          v: 500,
          duration: 1.2,
          ease: "power1.in",
          onUpdate: () => {
            if (counterEl) counterEl.textContent = String(Math.round(counter.v));
          },
        },
        pt0 + 0.2
      );

      // 1. research (Aurora)
      const rt = T.research;
      botIn("aurora", rt - 0.1);
      armUp("aurora", rt + 0.3, 1.1);
      tl.to(S, { beam: 1, duration: 0.3 }, rt + 0.3);
      const conv = rt + 1.1;
      tl.to(S, { beam: 0, duration: 0.3 }, conv);
      tickets.forEach((m, i) => {
        const d = i * (0.25 / TICKET_N);
        tl.to(m.position, { x: briefPos.x, y: briefPos.y, z: briefPos.z, duration: 0.45, ease: "power3.in" }, conv + d);
        tl.to(m.scale, { x: 0.15, y: 0.15, z: 0.15, duration: 0.45, ease: "power2.in" }, conv + d);
        tl.to(m.rotation, { x: 0, y: 0, z: 0, duration: 0.45 }, conv + d);
        tl.set(m, { visible: false }, conv + 0.5 + d);
      });
      tl.to(brief.scale, { x: 1, y: 1, z: 1, duration: 0.45, ease: "back.out(1.6)" }, conv + 0.42);
      showBetween(TG.brief, conv + 0.45, T.design + 0.1);

      // 2. design (Atom): findings expand into a blueprint, then tokens, then the real UI
      const bt = T.design;
      botIn("atom", bt - 0.15);
      armUp("atom", bt + 0.15, 1.6);
      tl.to(brief.position, { x: L.S.x, y: L.S.y, z: 0.05, duration: 0.55, ease: "power3.inOut" }, bt);
      tl.to(brief.scale, { x: (W * L.scale) / briefW, y: (H * L.scale) / briefH, duration: 0.55, ease: "power3.inOut" }, bt);
      tl.to(briefMat, { opacity: 0, duration: 0.35 }, bt + 0.3);
      tl.to(bpGrid.material, { opacity: 0.75, duration: 0.5 }, bt + 0.12);
      tl.to(S, { wire: 1, duration: 0.8, ease: "power1.inOut" }, bt + 0.2);
      tl.to(guideMat, { opacity: 0.4, duration: 0.45 }, bt + 0.3);

      const dt = bt + 0.8;
      const dHead = () => bots.atom.group.position.clone().add(new THREE.Vector3(0.45, AGENT_H + 0.42, 0.2));
      swatches.forEach((s, i) => {
        tl.call(
          () => {
            const p = dHead();
            s.position.set(p.x + (i - 2.5) * 0.27, p.y, p.z);
          },
          undefined,
          dt - 0.01
        );
        tl.to(s.scale, { x: 1, y: 1, z: 1, duration: 0.28, ease: "back.out(2.5)" }, dt + i * 0.035);
      });
      tl.call(
        () => {
          const p = dHead();
          typeSprite.position.set(p.x + 1.05, p.y + 0.05, p.z);
        },
        undefined,
        dt - 0.01
      );
      tl.to(typeSprite.material, { opacity: 1, duration: 0.25 }, dt + 0.08);
      const flyT = dt + 0.32;
      blocks.forEach((b, k) => {
        const s = swatches[k % swatches.length];
        const tw = stage.localToWorld(b.center.clone().setZ(0.05));
        if (k < swatches.length) {
          tl.to(s.position, { x: tw.x, y: tw.y, z: tw.z, duration: 0.4, ease: "power2.in" }, flyT + k * 0.04);
          tl.to(s.scale, { x: 0.0001, y: 0.0001, z: 0.0001, duration: 0.12 }, flyT + 0.36 + k * 0.04);
        }
        tl.to(b.tokenMat, { opacity: 0.38, duration: 0.25 }, flyT + 0.26 + (k % 6) * 0.04 + Math.floor(k / 6) * 0.06);
      });
      const titleWorld = stage.localToWorld(toLocal(0.36, 0.13));
      tl.to(typeSprite.position, { x: titleWorld.x, y: titleWorld.y, z: 0.4, duration: 0.4, ease: "power2.in" }, flyT + 0.08);
      tl.to(typeSprite.material, { opacity: 0, duration: 0.18 }, flyT + 0.45);
      tl.to(lineMat, { opacity: 0.7, duration: 0.35 }, flyT + 0.25);

      const ut = bt + 1.45;
      tl.to(page.material, { opacity: 1, duration: 0.3 }, ut);
      tl.to(bpGrid.material, { opacity: 0.35, duration: 0.35 }, ut);
      blocks.forEach((b, k) => {
        const t0 = ut + 0.04 + k * 0.035;
        tl.fromTo(b.ui.position, { z: 0.9 }, { z: 0.012, duration: 0.4, ease: "power3.out", immediateRender: false }, t0);
        tl.to(b.uiMat, { opacity: 1, duration: 0.26 }, t0);
        tl.to(b.tokenMat, { opacity: 0, duration: 0.26 }, t0 + 0.18);
      });
      tl.to(lineMat, { opacity: 0.35, duration: 0.35 }, ut + 0.45);

      // 3. build (Nexa): code streams in, the AI agent and integrations come online
      const ct = T.build;
      botIn("nexa", ct - 0.2);
      armUp("nexa", ct + 0.05, 1.2);
      tl.to(S, { code: 1, duration: 0.3 }, ct + 0.05);
      tl.to(S, { code: 0, duration: 0.4 }, ct + 0.95);
      glyphs.forEach((g) => {
        const off = g.userData.off as number;
        tl.to(g.material, { opacity: 0.95, duration: 0.2 }, ct + 0.1 + off * 0.3);
        tl.to(g.material, { opacity: 0, duration: 0.3 }, ct + 0.85 + off * 0.15);
      });
      const at = ct + 0.55;
      tl.to(core.scale, { x: 1, y: 1, z: 1, duration: 0.55, ease: "back.out(1.8)" }, at);
      hubBlocks.forEach((c, i) => tl.to(c.g.scale, { x: 1, y: 1, z: 1, duration: 0.4, ease: "back.out(2)" }, at + 0.08 + i * 0.12));
      hubLinks.forEach((l, i) => tl.to(l.scale, { x: 1, y: 1, z: 1, duration: 0.25 }, at + 0.25 + i * 0.12));
      tubes.forEach((tb, i) => {
        const o = { v: 0 };
        tl.to(
          o,
          {
            v: 1,
            duration: 0.55,
            ease: "power2.inOut",
            onUpdate: () => tb.geo.setDrawRange(0, Math.floor((o.v * tb.total) / 3) * 3),
          },
          at + 0.3 + i * 0.08
        );
      });
      tl.to(S, { api: 1, duration: 0.3 }, at + 0.75);
      showBetween(TG.ai, at + 0.35, T.test);
      showBetween(TG.hub, at + 0.35, T.test);
      showBetween(TG.api, at + 0.7, T.test);

      // 4. test (Lumi)
      const qt = T.test;
      botIn("lumi", qt - 0.2);
      armUp("lumi", qt + 0.05, 0.85);
      tl.to(S, { scanning: 1, duration: 0.15 }, qt + 0.08);
      const scanState = { y: 0 };
      tl.fromTo(scanState, { y: 0 }, { y: 1, duration: 0.7, ease: "power1.inOut", immediateRender: false }, qt + 0.1);
      tl.to(S, { scanning: 0, duration: 0.15 }, qt + 0.8);
      checks.forEach((c) => tl.to(c.scale, { x: 0.2, y: 0.2, z: 0.2, duration: 0.25, ease: "back.out(3)" }, qt + 0.12 + (c.userData.top as number) * 0.68));
      showBetween(TG.tests, qt + 0.75, T.launch + 0.15);

      // 5. launch (Sage): the product goes live, the chat widget answers a real question
      const lt = T.launch;
      botIn("sage", lt - 0.2);
      armUp("sage", lt + 0.1, 1.0);
      tl.to([lineMat, guideMat, bpGrid.material], { opacity: 0, duration: 0.4 }, lt);
      checks.forEach((c) => tl.to(c.scale, { x: 0.0001, y: 0.0001, z: 0.0001, duration: 0.2 }, lt));
      tl.set(bezel, { visible: true }, lt + 0.1);
      tl.to(bezelMat, { opacity: 1, duration: 0.4 }, lt + 0.1);
      tl.to(bezelGlowMat, { opacity: 0.9, duration: 0.4 }, lt + 0.2);
      tl.to(stage.scale, { x: L.scale * 1.03, y: L.scale * 1.03, z: L.scale * 1.03, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1 }, lt + 0.05);
      tl.to(chat.scale, { x: 1, y: 1, z: 1, duration: 0.45, ease: "back.out(1.7)" }, lt + 0.3);
      tl.to(chatMat, { opacity: 1, duration: 0.25 }, lt + 0.3);
      tl.to(chat.position, { x: chatHome.x + 0.35, y: chatHome.y + 0.15, z: 0.55, duration: 0.5, ease: "power2.out" }, lt + 0.3);
      showBetween(TG.live, lt + 0.45, T.result);

      // 6. result: the whole team lights up
      const rs = T.result;
      showBetween(TG.result, rs + 0.15, T.fly);
      tl.to(chat.position, { x: chatHome.x, y: chatHome.y, z: 0.1, duration: 0.35, ease: "power2.in" }, rs);
      tl.to(chat.scale, { x: 0.0001, y: 0.0001, z: 0.0001, duration: 0.3, ease: "power2.in" }, rs + 0.1);
      AGENTS.forEach((a, i) => {
        tl.to(bots[a.id].mat.uniforms.bright, { value: 0.96, duration: 0.35 }, rs + 0.2 + i * 0.07);
        tl.to(bots[a.id].ringM, { opacity: 0.95, duration: 0.35 }, rs + 0.2 + i * 0.07);
      });

      // fly through the screen into the site
      const ft = T.fly;
      tl.to(cam, { az: 0, el: 0, tx: 0, ty: L.S.y, dist: 1.4 * L.scale, duration: T.end - ft, ease: "power2.in" }, ft);
      tl.to(veilMat, { opacity: 1, duration: 0.55, ease: "power1.in" }, T.fade - 0.3);
      tl.to(root, { opacity: 0, duration: T.end - T.fade, ease: "power1.in" }, T.fade);
      tl.call(() => {
        if (!debug) finish(false);
      }, undefined, T.end);

      // ---------- per-frame update (driven by timeline time, so frames are reproducible) ----------
      const tmp = new THREE.Vector3();
      const tmp2 = new THREE.Vector3();
      const botList = AGENTS.map((a) => bots[a.id]);
      let stageIndex = -1;
      const update = (t: number) => {
        // stage, overlay state and tags all follow the timeline time
        let si = -1;
        STAGES.forEach((s, i) => {
          if (t >= T[s.key]) si = i;
        });
        if (si !== stageIndex && si >= 0) {
          stageIndex = si;
          setStage(si);
        }
        root.classList.toggle("is-started", t >= 0.05);
        root.classList.toggle("is-leaving", t >= T.fly);
        tagWindows.forEach(([tag, from, to]) => showTag(tag, t >= from && t < to));

        target.set(cam.tx, cam.ty, cam.tz);
        camera.position.set(
          cam.tx + Math.sin(cam.az) * Math.cos(cam.el) * cam.dist,
          cam.ty + Math.sin(cam.el) * cam.dist + 0.35 * (cam.dist / 9),
          cam.tz + Math.cos(cam.az) * Math.cos(cam.el) * cam.dist
        );
        camera.lookAt(target);
        stars.rotation.y = t * 0.01;

        for (const b of botList) {
          b.group.rotation.y = Math.atan2(camera.position.x - b.group.position.x, camera.position.z - b.group.position.z);
          b.mat.uniforms.time.value = t;
          b.plane.scale.y = 1 + Math.sin(t * 1.7 + b.ph) * 0.004;
        }

        // research beam + ticket drift
        beamMat.opacity = S.beam * (0.07 + Math.sin(t * 18) * 0.015);
        if (S.beam > 0.001) {
          beam.position.copy(headPos(bots.aurora));
          tmp.copy(cloudC).add(tmp2.set(Math.sin(t * 2.4) * 1.2, Math.cos(t * 1.7) * 0.4, 0));
          beam.lookAt(tmp);
        }
        if (t < conv) {
          tickets.forEach((m, i) => {
            if (m.scale.x < 0.5) return;
            const home = m.userData.home as THREE.Vector3;
            m.position.y = home.y + Math.sin(t * 1.6 + (m.userData.ph as number)) * 0.05;
            const lit = Math.max(0, 1 - Math.abs(((t * 0.9 + i * 0.13) % 1.6) - 0.3) * 4) * S.beam;
            m.material.color.setScalar(0.8 + lit * 0.18);
          });
        }

        // code stream
        pMat.opacity = S.code;
        particles.visible = S.code > 0.001;
        if (particles.visible) {
          const src = handPos(bots.nexa);
          for (let i = 0; i < PN; i += 1) {
            const d = pData[i];
            const p = (t * d.sp + d.off) % 1;
            const end = stage.localToWorld(tmp2.copy(d.end));
            const cx = (src.x + end.x) / 2 + d.jit;
            const cy = Math.max(src.y, end.y) + d.lift;
            const cz = (src.z + end.z) / 2 + 0.6;
            const q = 1 - p;
            pPos[i * 3] = q * q * src.x + 2 * q * p * cx + p * p * end.x;
            pPos[i * 3 + 1] = q * q * src.y + 2 * q * p * cy + p * p * end.y;
            pPos[i * 3 + 2] = q * q * src.z + 2 * q * p * cz + p * p * end.z;
          }
          (pGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
          glyphs.forEach((g) => {
            const off = g.userData.off as number;
            const side = g.userData.side as number;
            const p = ((t - T.build) * 0.75 + off) % 1;
            g.position.set(
              src.x + (stage.position.x - src.x) * p + side * 1.4 * Math.sin(p * Math.PI),
              src.y + 0.4 + Math.sin(p * Math.PI) * 1.3,
              src.z + (0.3 - src.z) * p
            );
          });
        }

        // AI core / hub idle
        core.rotation.y = t * 0.6;
        icoWire.rotation.x = t * 0.4;
        orbits.forEach((o, i) => {
          o.rotation.z = t * (i ? -0.9 : 0.7);
        });
        coreBall.scale.setScalar(1 + Math.sin(t * 5) * 0.05);
        hubBlocks.forEach((c, i) => {
          c.g.rotation.y = Math.sin(t * 0.8 + i) * 0.25;
          c.inner.rotation.set(t * 1.5, t, 0);
        });
        tubes.forEach((tb, j) =>
          tb.pulses.forEach((p, i) => {
            p.visible = S.api > 0.01;
            if (p.visible) {
              tb.curve.getPointAt((t * 0.7 + i / 3 + j * 0.17) % 1, p.position);
              p.scale.setScalar(S.api);
            }
          })
        );

        lineGeo.setDrawRange(0, Math.floor((S.wire * wireCount) / 2) * 2);

        scanMat.opacity = S.scanning;
        scanTrailMat.opacity = S.scanning * 0.55;
        const sy = H / 2 - scanState.y * H;
        scan.position.y = sy;
        scanTrail.position.y = sy + 0.25;

        // gentle float for the chat widget
        if (chat.scale.x > 0.01) chat.rotation.y = Math.sin(t * 1.2) * 0.08 - 0.12;

        // typed caption
        if (S.stage >= 0) {
          const st = STAGES[S.stage];
          const n = Math.max(0, Math.min(st.line.length, Math.floor((t - T[st.key]) * TYPE_SPEED)));
          if (S.stage !== typedStage || n !== typedCount) {
            typedStage = S.stage;
            typedCount = n;
            lineEl.textContent = st.line.slice(0, n);
          }
        }

        // stage tracker fill
        STAGES.forEach((s, i) => {
          const a = T[s.key];
          const b = i < STAGES.length - 1 ? T[STAGES[i + 1].key] : T.fly;
          stepFills[i].style.width = `${(Math.min(1, Math.max(0, (t - a) / (b - a))) * 100).toFixed(1)}%`;
        });

        // tags follow their 3D anchors (kept on screen)
        const w = window.innerWidth;
        const h = window.innerHeight;
        tags.forEach((tag) => {
          if (!tag.on) return;
          const v = tag.getPos().project(camera);
          const half = (tag.el.offsetWidth || 120) / 2 + 10;
          const x = Math.min(w - half, Math.max(half, ((v.x + 1) / 2) * w));
          const y = Math.min(h - 140, Math.max(56, ((1 - v.y) / 2) * h));
          tag.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
        });
      };
      const frame = () => {
        try {
          update(tl.time());
          if (composer) composer.render();
          else renderer.render(scene, camera);
        } catch (error) {
          console.warn("[intro] frame failed:", error);
          renderer.setAnimationLoop(null);
          finish(false);
        }
      };

      // ---------- resize / lifecycle ----------
      const onResize = () => {
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        composer?.setSize(window.innerWidth, window.innerHeight);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        if (!root.classList.contains("is-leaving")) {
          const next = fitDist(camera.aspect);
          // keep the opening close-up in proportion while it is still running
          if (tl.time() >= T.research + 1) cam.dist = next;
          (scene.fog as THREE.FogExp2).density = 0.5 / next;
        }
        if (debug) frame();
      };
      window.addEventListener("resize", onResize);

      const removeKey = cleanupRef.current;
      let cleaned = false;
      cleanupRef.current = () => {
        if (cleaned) return;
        cleaned = true;
        removeKey();
        renderer.setAnimationLoop(null);
        tl.kill();
        window.removeEventListener("resize", onResize);
        disposables.forEach((d) => d.dispose());
        composer?.dispose();
        // no forceContextLoss(): React may hand the same <canvas> to a remounted intro (Strict Mode, Fast Refresh)
        renderer.dispose();
        const debugWindow = window as Window & { __exilenceIntro?: unknown };
        delete debugWindow.__exilenceIntro;
      };
      if (disposed) {
        cleanupRef.current();
        return;
      }

      camera.updateProjectionMatrix();
      renderer.compile(scene, camera);

      if (debug) {
        (window as Window & { __exilenceIntro?: unknown }).__exilenceIntro = {
          duration: tl.duration(),
          T,
          seek(time: number) {
            tl.seek(time, false);
            frame();
            return tl.time();
          },
        };
        tl.seek(0.01, false);
        frame();
        return;
      }
      tl.play(0);
      renderer.setAnimationLoop(frame);
    };

    // Never leave a visitor stuck behind a broken intro: any failure just reveals the site.
    run().catch((error: unknown) => {
      console.warn("[intro] failed:", error);
      finish(false);
    });

    return () => {
      disposed = true;
      cleanupRef.current();
      cleanupRef.current = () => undefined;
      document.documentElement.classList.remove("ai-team-intro-active");
    };
  }, [portalTarget, finish]);

  if (!portalTarget) return null;

  return createPortal(
    <div ref={rootRef} className="xb-intro" data-nosnippet aria-label="Exilence intro: the AI team solves a client problem">
      <style>{INTRO_CSS}</style>
      <canvas ref={canvasRef} className="xb-canvas" aria-hidden="true" />
      <div className="xb-vignette" aria-hidden="true" />
      <div className="xb-top">
        <img className="xb-logo" src="/logo.png" alt="EXILENCE" />
        <span className="xb-kicker">
          <i />
          Live build · AI team
        </span>
      </div>
      <button type="button" className="xb-skip" onClick={() => finish(true)}>
        Skip intro
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </button>
      <div ref={tagsRef} className="xb-tags" aria-hidden="true" />
      <div className="xb-host">
        <span ref={avatarRef} className="xb-avatar" aria-hidden="true" />
        <div className="xb-bubble">
          <b ref={nameRef}>Exilence</b>
          <span ref={lineRef} className="xb-line" aria-live="polite" />
        </div>
      </div>
      <ol ref={stepsRef} className="xb-steps" aria-hidden="true">
        {STAGES.map((s) => (
          <li key={s.key}>
            <i>
              <b />
            </i>
            <span>{s.label}</span>
          </li>
        ))}
      </ol>
    </div>,
    portalTarget
  );
}
