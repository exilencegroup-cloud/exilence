"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/*
 * "The Build Stage" intro (about 18 s, skippable).
 *
 * A dark stage with a product screen in the middle. The five Exilence agents light up as glowing
 * orbs on the platform. One by one each agent steps forward, beams its work onto the screen
 * (research data, a blueprint, code, a deploy checklist, test results), then steps back.
 * At the end the team gathers and the screen shows the before / after result.
 *
 * Edit the story in AGENTS / CAPTIONS, and the timing in T (seconds).
 * Review frame by frame: /?intro=replay&introdebug=1 pauses it; then in the console
 * __exilenceBuildStage.seek(6) renders the moment at 6 s (or add &introat=6 to the URL).
 */

type AgentId = "aurora" | "atom" | "nexa" | "sage" | "lumi";
type StageKey = "research" | "design" | "build" | "launch" | "test";

type Agent = {
  id: AgentId;
  name: string;
  role: string;
  stage: StageKey;
  label: string;
  color: number;
  css: string;
};

// Order follows the build: research, design, build, launch, test.
// FACE: which way each illustration's body is turned (+1 viewer's right, -1 left, 0 square on).
// Agents are mirrored so they always turn towards the middle of the stage or the screen they work on.
const FACE: Record<AgentId, number> = { aurora: 1, atom: -1, nexa: 0, sage: -1, lumi: 1 };
const AGENTS: Agent[] = [
  { id: "aurora", name: "Aurora", role: "Research", stage: "research", label: "Research", color: 0xffd984, css: "#FFD984" },
  { id: "atom", name: "Atom", role: "Design", stage: "design", label: "Design", color: 0x59fff1, css: "#59FFF1" },
  { id: "nexa", name: "Nexa", role: "Build", stage: "build", label: "Build", color: 0xf06bff, css: "#F06BFF" },
  { id: "sage", name: "Sage", role: "Launch", stage: "launch", label: "Launch", color: 0xb896ff, css: "#B896FF" },
  { id: "lumi", name: "Lumi", role: "Test", stage: "test", label: "Test", color: 0x66d8ff, css: "#66D8FF" },
];

// Timeline in seconds. Each agent owns [start, next start).
const T = {
  ignite: 0.3,
  screenOn: 0.6,
  research: 2.0,
  design: 4.7,
  build: 7.4,
  launch: 10.1,
  test: 12.5,
  result: 14.9,
  exit: 17.6,
  fade: 18.1,
  end: 18.7,
};
const MOVE = 0.7; // seconds an agent takes to float to the screen (and back)
const STAGE_END: Record<StageKey, number> = {
  research: T.design,
  design: T.build,
  build: T.launch,
  launch: T.test,
  test: T.result,
};

const CAPTIONS: { at: number; agent: AgentId | null; who: string; role: string; line: string }[] = [
  { at: 0, agent: null, who: "Exilence", role: "AI build team", line: "500 support tickets a day. Meet the team that fixes it." },
  { at: T.research, agent: "aurora", who: "Aurora", role: "Research", line: "Aurora digs into the data. 68% of tickets are repeats." },
  { at: T.design, agent: "atom", who: "Atom", role: "Design", line: "Atom blueprints the fix: AI answers, people take edge cases." },
  { at: T.build, agent: "nexa", who: "Nexa", role: "Build", line: "Nexa writes the agent and wires in the helpdesk." },
  { at: T.launch, agent: "sage", who: "Sage", role: "Launch", line: "Sage deploys it to chat, email and the helpdesk." },
  { at: T.test, agent: "lumi", who: "Lumi", role: "Test", line: "Lumi runs 1,000 real tickets through it. All pass." },
  { at: T.result, agent: null, who: "Exilence", role: "Result", line: "60% less manual work. That's the Exilence AI team." },
];

const STEPS: { key: StageKey | "result"; label: string; css: string; start: number; end: number }[] = [
  ...AGENTS.map((a) => ({ key: a.stage, label: a.label, css: a.css, start: T[a.stage], end: STAGE_END[a.stage] })),
  { key: "result", label: "Result", css: "#3DDC97", start: T.result, end: T.exit },
];

const TYPE_SPEED = 40; // caption characters per second
// Agent art: 880x1100 transparent WebP, feet about 3.2% above the bottom edge.
// Bump the version whenever the files in /public/agents/final change (they are cached as immutable).
const ART_VERSION = "final-agents-v5";
const artUrl = (id: AgentId) => `/agents/final/${id}-final.webp?v=${ART_VERSION}`;
const ART_ASPECT = 880 / 1100;
const ART_FEET = 0.032;
const SPARK_COUNT = 56; // particles orbiting the active agent
const REVEAL = 1.05; // seconds for the hologram sweep that materialises each agent
const BRAND = 0x59fff1;
const BG = 0x04070a;

// Product screen (canvas pixels) and its panels.
const SW = 1280;
const SH = 800;
const PANELS: Record<StageKey, [number, number, number, number]> = {
  research: [24, 88, 604, 330],
  design: [652, 88, 604, 330],
  build: [24, 442, 604, 334],
  launch: [652, 442, 292, 334],
  test: [964, 442, 292, 334],
};

const CODE = [
  "const agent = createAgent({",
  '  model: "support-v2",',
  "  knowledge: helpdesk.articles,",
  "  tools: [orders.lookup, refunds.status],",
  "});",
  "",
  'agent.on("ticket", async (ticket) => {',
  "  if (ticket.confidence < 0.8)",
  "    return handoff(ticket, team);",
  "  return agent.reply(ticket);",
  "});",
];
const CODE_CHARS = CODE.reduce((n, l) => n + l.length + 1, 0);

const RESEARCH_BARS: [string, number][] = [
  ["Where is my order?", 31],
  ["Reset my password", 18],
  ["Refund status", 11],
  ["Change address", 8],
  ["Everything else", 32],
];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const easeIn = (x: number) => x * x * x;
const backOut = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function rand(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let r = Math.imul(a ^ (a >>> 15), 1 | a);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Work progress of a stage: 0 before it, 0..1 while the agent works, 1 after.
function stageWork(stage: StageKey, t: number) {
  const s = T[stage];
  const e = STAGE_END[stage];
  return seg(t, s + MOVE, e - MOVE - 0.15);
}

const INTRO_CSS = `
.bsi-root{position:fixed;inset:0;z-index:9999;overflow:hidden;background:#04070a;color:#fff;font-family:inherit;opacity:1}
.bsi-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.bsi-vignette{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 42%,transparent 52%,rgba(0,0,0,.6) 100%)}
.bsi-top{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:22px 30px;pointer-events:none}
.bsi-brand{display:flex;align-items:center;gap:16px}
.bsi-logo{height:26px;width:auto;display:block}
.bsi-kicker{display:flex;align-items:center;gap:8px;padding:6px 11px;border-radius:999px;border:1px solid rgba(89,255,241,.22);background:rgba(89,255,241,.06);font-size:10.5px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:rgba(255,255,255,.66)}
.bsi-kicker i{width:6px;height:6px;border-radius:50%;background:#59FFF1;box-shadow:0 0 10px #59FFF1;animation:bsi-pulse 1.1s ease-in-out infinite}
.bsi-skip{pointer-events:auto;display:flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(10,16,22,.6);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:rgba(255,255,255,.86);font-size:13px;font-weight:500;cursor:pointer;transition:background .2s,border-color .2s,color .2s}
.bsi-skip:hover{background:rgba(89,255,241,.12);border-color:rgba(89,255,241,.5);color:#fff}
.bsi-skip:focus-visible{outline:2px solid #59FFF1;outline-offset:3px}
.bsi-steps{position:absolute;left:30px;top:50%;transform:translateY(-50%);margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:16px;pointer-events:none}
.bsi-step{display:grid;grid-template-columns:22px 40px auto;align-items:center;gap:10px;color:rgba(255,255,255,.32);transition:color .35s}
.bsi-step .bsi-n{font-size:10px;font-weight:600;letter-spacing:.08em;font-variant-numeric:tabular-nums}
.bsi-step i{position:relative;display:block;height:3px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}
.bsi-step b{position:absolute;inset:0;transform-origin:left center;transform:scaleX(0);background:var(--c);box-shadow:0 0 8px var(--c)}
.bsi-step span{font-size:11.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase}
.bsi-step.is-done{color:rgba(255,255,255,.62)}
.bsi-step.is-active{color:#fff}
.bsi-step.is-active span{text-shadow:0 0 14px var(--c)}
.bsi-caption{--c:#59FFF1;position:absolute;left:50%;bottom:30px;transform:translateX(-50%);width:min(660px,calc(100% - 32px));display:flex;align-items:center;gap:14px;padding:12px 20px 12px 12px;border-radius:20px;border:1px solid rgba(255,255,255,.09);background:rgba(7,12,17,.74);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 24px 70px rgba(0,0,0,.5);pointer-events:none}
.bsi-avatar{position:relative;flex:none;width:50px;height:50px;border-radius:50%;overflow:hidden;border:2px solid var(--c);box-shadow:0 0 22px color-mix(in srgb,var(--c) 55%,transparent);background:#0b1218;transition:border-color .3s,box-shadow .3s}
.bsi-avatar img{position:absolute;left:50%;top:0;width:150%;height:auto;transform:translate(-50%,-3%)}
.bsi-avatar img.is-mark{width:70%;top:50%;transform:translate(-50%,-50%)}
.bsi-text{min-width:0;flex:1}
.bsi-who{display:flex;align-items:baseline;gap:8px;margin-bottom:3px}
.bsi-who b{font-size:13px;font-weight:700;color:var(--c);transition:color .3s}
.bsi-who span{font-size:10.5px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.45)}
.bsi-line{font-size:16px;line-height:1.4;color:#EAF6F7;min-height:1.4em}
.bsi-caret{display:inline-block;width:2px;height:1.05em;margin-left:2px;vertical-align:-3px;background:var(--c);animation:bsi-blink .8s steps(1) infinite}
@keyframes bsi-pulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes bsi-blink{0%,100%{opacity:1}50%{opacity:0}}
@media (max-width:767px){
  .bsi-top{padding:16px 16px}
  .bsi-logo{height:20px}
  .bsi-kicker{display:none}
  .bsi-skip{padding:8px 13px;font-size:12px}
  .bsi-steps{left:16px;right:16px;top:64px;transform:none;flex-direction:row;gap:6px}
  .bsi-step{flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:6px}
  .bsi-step .bsi-n{display:none}
  .bsi-step i{width:100%}
  .bsi-step span{font-size:8.5px;letter-spacing:.1em}
  .bsi-caption{bottom:18px;gap:11px;padding:10px 14px 10px 10px;border-radius:16px}
  .bsi-avatar{width:42px;height:42px}
  .bsi-line{font-size:14px}
}
`;

type BuildStageIntroProps = {
  onComplete?: () => void;
  onReady?: () => void;
};

export default function BuildStageIntro({ onComplete, onReady }: BuildStageIntroProps) {
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLImageElement>(null);
  const whoRef = useRef<HTMLElement>(null);
  const roleRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const finishedRef = useRef(false);
  const cleanupRef = useRef<() => void>(() => undefined);
  const onCompleteRef = useRef(onComplete);
  const onReadyRef = useRef(onReady);
  onCompleteRef.current = onComplete;
  onReadyRef.current = onReady;

  const finish = useCallback((fast: boolean) => {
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
  }, []);

  useEffect(() => {
    setPortalTarget(document.body);
  }, []);

  useEffect(() => {
    if (!portalTarget) return undefined;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const stepsEl = stepsRef.current;
    const captionEl = captionRef.current;
    const avatarEl = avatarRef.current;
    const whoEl = whoRef.current;
    const roleEl = roleRef.current;
    const lineEl = lineRef.current;
    if (!root || !canvas || !stepsEl || !captionEl || !avatarEl || !whoEl || !roleEl || !lineEl) return undefined;

    if (!hasWebGL()) {
      onReadyRef.current?.();
      finish(false);
      return undefined;
    }

    document.documentElement.classList.add("ai-team-intro-active");
    const params = new URLSearchParams(window.location.search);
    const debug = params.get("introdebug") === "1";
    const startAt = debug ? Number(params.get("introat") || 0) || 0 : 0;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish(true);
    };
    document.addEventListener("keydown", onKey);

    const nav = navigator as Navigator & { deviceMemory?: number };
    const low = (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory !== undefined && nav.deviceMemory <= 4);
    const fontFamily = getComputedStyle(document.body).fontFamily || "Inter, system-ui, sans-serif";
    const font = (weight: number, px: number) => `${weight} ${px}px ${fontFamily}`;

    const disposables: { dispose: () => void }[] = [];
    const keep = <V extends { dispose: () => void }>(x: V) => {
      disposables.push(x);
      return x;
    };
    const glow = (hex: number, k = 2) => new THREE.Color(hex).multiplyScalar(k);

    // ---------- renderer / scene ----------
    const dpr = Math.min(window.devicePixelRatio || 1, low ? 1.5 : 2);
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: debug,
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.FogExp2(BG, 0.05);
    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.05, 150);

    let composer: EffectComposer | null = null;
    let bloom: UnrealBloomPass | null = null;
    if (!low) {
      composer = new EffectComposer(renderer);
      composer.setPixelRatio(dpr);
      composer.setSize(window.innerWidth, window.innerHeight);
      composer.addPass(new RenderPass(scene, camera));
      bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.6, 0.45, 0.85);
      composer.addPass(bloom);
      composer.addPass(new OutputPass());
    }

    scene.add(new THREE.HemisphereLight(0xcff8ff, 0x061016, 0.9));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(3, 6, 8);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(BRAND, 2.2);
    rimLight.position.set(-4, 3, -6);
    scene.add(rimLight);

    // ---------- helpers ----------
    const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      if (g) draw(g, w, h);
      const tex = keep(new THREE.CanvasTexture(c));
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };
    const radialTex = (rgb: string, inner = 0.55) =>
      canvasTex(256, 256, (g, w, h) => {
        const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        r.addColorStop(0, `rgba(${rgb},${inner})`);
        r.addColorStop(0.45, `rgba(${rgb},${inner * 0.35})`);
        r.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = r;
        g.fillRect(0, 0, w, h);
      });
    const additive = (o: THREE.MeshBasicMaterialParameters) =>
      keep(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, ...o }));
    const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
    };
    const whiteHalo = radialTex("255,255,255", 1);

    // ---------- layout (landscape vs portrait) ----------
    const W = 4.8;
    const H = 3.0;
    let portrait = window.innerWidth / window.innerHeight < 0.9;
    const S = new THREE.Vector3(0, 1.75, -0.4); // screen centre
    // Agent positions are their feet on the floor.
    const layout = () => {
      const floor = portrait ? -2.35 : -1.45;
      const homes = portrait
        ? [-1.9, -0.95, 0, 0.95, 1.9].map((x, i) => new THREE.Vector3(x, floor, 0.7 + (i % 2 ? 0.35 : 0) + (i === 2 ? 0.1 : 0)))
        : [-3.1, -1.55, 0, 1.55, 3.1].map((x) => new THREE.Vector3(x, floor, 0.5 - Math.abs(x) * 0.08));
      const work = AGENTS.map((_, i) => {
        const side = [-1, 1, -1, 1, 1][i];
        return portrait
          ? new THREE.Vector3(side * 1.05, S.y + H / 2 + 0.25, S.z + 0.9) // floats above the screen
          : new THREE.Vector3(side * (W / 2 + 0.45), S.y - 0.35, S.z + 0.75); // floats beside the screen
      });
      const gather = portrait
        ? [-1.8, -0.9, 0, 0.9, 1.8].map((x) => new THREE.Vector3(x, floor, 1.6 - Math.abs(x) * 0.1))
        : [-2.7, -1.35, 0, 1.35, 2.7].map((x) => new THREE.Vector3(x, floor, 0.75 - Math.abs(x) * 0.08));
      const tan = Math.tan(THREE.MathUtils.degToRad(19));
      const aspect = window.innerWidth / window.innerHeight;
      const needX = portrait ? W / 2 + 0.1 : 4.8;
      const needY = portrait ? 3.9 : 2.95;
      const dist = Math.max(needX / (tan * aspect), needY / tan);
      const lookY = portrait ? 0.4 : 0.8;
      return { floor, homes, work, gather, dist, lookY, orbScale: 1, charH: portrait ? 1.45 : 1.6 };
    };
    let L = layout();

    // ---------- environment ----------
    const env = new THREE.Group();
    scene.add(env);
    const grid = new THREE.GridHelper(70, 140, glow(BRAND, 0.85), glow(0x0e9f98, 0.5));
    const gridMat = grid.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.22;
    gridMat.depthWrite = false;
    keep(grid.geometry);
    keep(gridMat);
    env.add(grid);

    const platformMat = additive({ map: radialTex("89,255,241", 0.6), opacity: 0.32 });
    const platform = new THREE.Mesh(keep(new THREE.CircleGeometry(6.5, 64)), platformMat);
    platform.rotation.x = -Math.PI / 2;
    env.add(platform);

    const ringMats: THREE.MeshBasicMaterial[] = [];
    const rings = new THREE.Group();
    [2.4, 3.9, 5.4].forEach((r, i) => {
      const m = additive({ color: glow(BRAND, 1.3 - i * 0.3), opacity: 0 });
      ringMats.push(m);
      const ring = new THREE.Mesh(keep(new THREE.RingGeometry(r, r + 0.018, 160)), m);
      ring.rotation.x = -Math.PI / 2;
      rings.add(ring);
    });
    // tick marks around the outer ring, slowly turning
    const tickPos = new Float32Array(96 * 3);
    for (let i = 0; i < 96; i += 1) {
      const a = (i / 96) * Math.PI * 2;
      tickPos.set([Math.cos(a) * 4.6, 0.01, Math.sin(a) * 4.6], i * 3);
    }
    const tickGeo = keep(new THREE.BufferGeometry());
    tickGeo.setAttribute("position", new THREE.BufferAttribute(tickPos, 3));
    const tickMat = keep(new THREE.PointsMaterial({ color: glow(BRAND, 1.4), size: 0.05, transparent: true, opacity: 0, depthWrite: false }));
    const ticks = new THREE.Points(tickGeo, tickMat);
    rings.add(ticks);
    env.add(rings);

    const backGlow = new THREE.Mesh(keep(new THREE.PlaneGeometry(26, 15)), additive({ map: radialTex("89,255,241", 0.5), opacity: 0.1, fog: false }));
    backGlow.position.set(0, S.y + 0.3, -5);
    scene.add(backGlow);

    // stars: a far shell above the horizon
    const r1 = rand(11);
    const starCount = low ? 600 : 1300;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const th = r1() * Math.PI * 2;
      const ph = Math.acos(1 - r1() * 1.05);
      const rad = 30 + r1() * 25;
      starPos.set([Math.sin(ph) * Math.cos(th) * rad, Math.cos(ph) * rad - 4, Math.sin(ph) * Math.sin(th) * rad - 10], i * 3);
    }
    const starGeo = keep(new THREE.BufferGeometry());
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = keep(new THREE.PointsMaterial({ color: 0xdff6ff, size: 0.12, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // dust drifting around the stage
    const dustCount = low ? 140 : 260;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      dustPos.set([(r1() - 0.5) * 14, r1() * 6 - 2.5, (r1() - 0.5) * 9 - 0.5], i * 3);
    }
    const dustGeo = keep(new THREE.BufferGeometry());
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = keep(new THREE.PointsMaterial({ color: glow(BRAND, 1.2), size: 0.035, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // ---------- product screen ----------
    const screenGroup = new THREE.Group();
    screenGroup.position.copy(S);
    scene.add(screenGroup);
    const bezel = new THREE.Mesh(
      keep(new RoundedBoxGeometry(W + 0.2, H + 0.2, 0.14, 4, 0.08)),
      keep(new THREE.MeshStandardMaterial({ color: 0x0a1016, roughness: 0.35, metalness: 0.7 }))
    );
    screenGroup.add(bezel);
    const edgeMat = additive({ map: radialTex("89,255,241", 0.9), opacity: 0 });
    const edge = new THREE.Mesh(keep(new THREE.PlaneGeometry(W + 2.4, H + 2.2)), edgeMat);
    edge.position.z = -0.1;
    screenGroup.add(edge);

    const screenScale = low || portrait ? 0.75 : 1;
    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = Math.round(SW * screenScale);
    screenCanvas.height = Math.round(SH * screenScale);
    const sg = screenCanvas.getContext("2d");
    const screenTex = keep(new THREE.CanvasTexture(screenCanvas));
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = 4;
    const screenMat = keep(new THREE.MeshBasicMaterial({ map: screenTex, transparent: true, opacity: 0, color: new THREE.Color(0.92, 0.92, 0.92) }));
    const screen = new THREE.Mesh(keep(new THREE.PlaneGeometry(W, H)), screenMat);
    screen.position.z = 0.075;
    screenGroup.add(screen);
    // light the screen throws on the floor
    const spillMat = additive({ map: radialTex("89,255,241", 0.7), opacity: 0 });
    const spill = new THREE.Mesh(keep(new THREE.PlaneGeometry(8, 4)), spillMat);
    spill.rotation.x = -Math.PI / 2;
    scene.add(spill);

    const screenPoint = (cx: number, cy: number, out: THREE.Vector3) =>
      out.set(S.x + (cx / SW - 0.5) * W, S.y + (0.5 - cy / SH) * H, S.z + 0.09);

    // ---------- agents: glowing orbs on pedestals ----------
    const labelTex = (a: Agent) =>
      canvasTex(512, 140, (g, w) => {
        g.textAlign = "center";
        g.font = font(700, 54);
        g.fillStyle = a.css;
        g.shadowColor = a.css;
        g.shadowBlur = 18;
        g.fillText(a.name, w / 2, 62);
        g.shadowBlur = 0;
        g.font = font(600, 30);
        g.fillStyle = "rgba(255,255,255,0.62)";
        g.fillText(a.role.toUpperCase().split("").join(" "), w / 2, 112);
      });

    type AgentRig = {
      stage: THREE.Group;
      stageRingMat: THREE.MeshBasicMaterial;
      stageOuterMat: THREE.MeshBasicMaterial;
      stageGlowMat: THREE.MeshBasicMaterial;
      body: THREE.Mesh;
      bodyMat: THREE.ShaderMaterial;
      aspect: number;
      scanRing: THREE.Mesh;
      refl: THREE.Mesh;
      reflMat: THREE.ShaderMaterial;
      shadow: THREE.Mesh;
      shadowMat: THREE.MeshBasicMaterial;
      scanRingMat: THREE.MeshBasicMaterial;
      motes: THREE.Points;
      motePos: Float32Array;
      moteCol: Float32Array;
      moteSeed: Float32Array;
      moteMat: THREE.PointsMaterial;
      beamGlow: THREE.Mesh;
      beamGlowMat: THREE.MeshBasicMaterial;
      beamHaze: THREE.Mesh;
      beamHazeMat: THREE.MeshBasicMaterial;
      flare: THREE.Sprite;
      flareMat: THREE.SpriteMaterial;
      ripples: THREE.Mesh[];
      rippleMats: THREE.MeshBasicMaterial[];
      group: THREE.Group;
      orb: THREE.Group;
      core: THREE.MeshBasicMaterial;
      shell: THREE.Mesh;
      shellMat: THREE.MeshBasicMaterial;
      ring: THREE.Mesh;
      ring2: THREE.Mesh;
      ringMat: THREE.MeshBasicMaterial;
      halo: THREE.Sprite;
      haloMat: THREE.SpriteMaterial;
      label: THREE.Sprite;
      labelMat: THREE.SpriteMaterial;
      pad: THREE.Group;
      padMat: THREE.MeshBasicMaterial;
      padGlowMat: THREE.MeshBasicMaterial;
      column: THREE.Mesh;
      columnMat: THREE.MeshBasicMaterial;
      beam: THREE.Mesh;
      beamMat: THREE.MeshBasicMaterial;
      packets: THREE.Sprite[];
      packetMat: THREE.SpriteMaterial;
      spark: THREE.Sprite;
      sparkMat: THREE.SpriteMaterial;
    };

    const columnTex = canvasTex(8, 128, (g, w, h) => {
      const lg = g.createLinearGradient(0, 0, 0, h);
      lg.addColorStop(0, "rgba(255,255,255,0)");
      lg.addColorStop(1, "rgba(255,255,255,0.85)");
      g.fillStyle = lg;
      g.fillRect(0, 0, w, h);
    });
    const sphereGeo = keep(new THREE.SphereGeometry(0.17, 32, 16));
    const shellGeo = keep(new THREE.IcosahedronGeometry(0.3, 1));
    const ringGeo = keep(new THREE.TorusGeometry(0.4, 0.01, 8, 96));
    const padGeo = keep(new THREE.RingGeometry(0.34, 0.4, 64));
    const padDiscGeo = keep(new THREE.CircleGeometry(0.75, 48));
    const stageRingGeo = keep(new THREE.RingGeometry(0.4, 0.47, 72));
    const stageOuterGeo = keep(new THREE.RingGeometry(0.56, 0.575, 72));
    const columnGeo = keep(new THREE.CylinderGeometry(0.3, 0.36, 1, 32, 1, true));
    const beamGeo = keep(new THREE.CylinderGeometry(0.012, 0.012, 1, 8, 1, true));
    const beamGlowGeo = keep(new THREE.CylinderGeometry(0.04, 0.04, 1, 12, 1, true));
    const beamHazeGeo = keep(new THREE.CylinderGeometry(0.1, 0.1, 1, 16, 1, true));
    const rippleGeo = keep(new THREE.RingGeometry(0.86, 1, 64));
    const scanRingGeo = keep(new THREE.RingGeometry(0.9, 1, 96));
    // body plane: 1 x 1, pivot at the feet (the art has a small margin under the feet)
    const bodyGeo = keep(new THREE.PlaneGeometry(1, 1));
    bodyGeo.translate(0, 0.5 - ART_FEET, 0);
    const up = new THREE.Vector3(0, 1, 0);

    // Hologram material for the agent art: a sweep line materialises the figure from the feet up,
    // with scanlines and a little row jitter in the band; while the agent works a slow scan passes over it.
    const holoMat = (color: number) =>
      keep(
        new THREE.ShaderMaterial({
          uniforms: {
            map: { value: null as THREE.Texture | null },
            tint: { value: new THREE.Color(color) },
            reveal: { value: 0 },
            bright: { value: 0.8 },
            opacity: { value: 0 },
            uActive: { value: 0 },
            uRefl: { value: 0 },
            time: { value: 0 },
          },
          vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
          fragmentShader: `uniform sampler2D map; uniform vec3 tint; uniform float reveal, bright, opacity, uActive, time, uRefl; varying vec2 vUv;
            float hash(float n){ return fract(sin(n) * 43758.5453); }
            void main() {
              float line = reveal * 1.16 - 0.08;
              float d = vUv.y - line;
              if (d > 0.012) discard;
              float band = 1.0 - smoothstep(0.0, 0.1, -d);
              vec2 uv = vUv;
              float row = floor(vUv.y * 110.0);
              uv.x += (hash(row * 1.7 + floor(time * 30.0)) - 0.5) * 0.035 * band * band;
              vec4 c = texture2D(map, uv);
              if (d > 0.0) {
                // the bright sweep edge, drawn only across the figure's silhouette
                float e = (1.0 - d / 0.012) * smoothstep(0.08, 0.4, c.a);
                if (e < 0.01) discard;
                gl_FragColor = vec4(tint * 2.6 * e + vec3(0.5) * e, e * opacity);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
                return;
              }
              float scan = 0.72 + 0.28 * step(0.5, fract(vUv.y * 240.0 - time * 5.0));
              vec3 col = c.rgb * bright;
              col = mix(col, tint * (0.35 + 0.9 * dot(c.rgb, vec3(0.333))), band * 0.7);
              col += tint * band * band * 1.6 * scan;
              float sweep = fract(time * 0.42) * 1.2 - 0.1;
              float sl = (1.0 - smoothstep(0.0, 0.016, abs(vUv.y - sweep))) * uActive;
              col += tint * sl * 0.9 + tint * uActive * 0.06;
              float a = c.a * opacity * mix(1.0, scan, band);
              if (uRefl > 0.0) { a *= uRefl * (1.0 - smoothstep(0.0, 0.5, vUv.y)); col *= 0.8; }
              if (a < 0.01) discard;
              gl_FragColor = vec4(col, a);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }`,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
    const shadowTex = canvasTex(128, 128, (g, w, h) => {
      const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      r.addColorStop(0, "rgba(0,0,0,0.85)");
      r.addColorStop(0.45, "rgba(0,0,0,0.45)");
      r.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, w, h);
    });
    const shadowGeo = keep(new THREE.PlaneGeometry(1, 1));
    const moteTex = canvasTex(64, 64, (g, w, h) => {
      const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      r.addColorStop(0, "rgba(255,255,255,1)");
      r.addColorStop(0.25, "rgba(255,255,255,0.65)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, w, h);
    });

    const rigs: AgentRig[] = AGENTS.map((a) => {
      const group = new THREE.Group();
      const orb = new THREE.Group();
      group.add(orb);
      const core = keep(new THREE.MeshBasicMaterial({ color: glow(a.color, 2.2) }));
      orb.add(new THREE.Mesh(sphereGeo, core));
      const shellMat = keep(new THREE.MeshBasicMaterial({ color: glow(a.color, 1.1), wireframe: true, transparent: true, opacity: 0.55 }));
      const shell = new THREE.Mesh(shellGeo, shellMat);
      orb.add(shell);
      const ringMat = additive({ color: glow(a.color, 1.6), opacity: 0.85 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2.4;
      orb.add(ring);
      const ring2 = new THREE.Mesh(ringGeo, ringMat);
      ring2.scale.setScalar(0.78);
      ring2.rotation.set(Math.PI / 1.7, 0.6, 0);
      orb.add(ring2);
      const haloMat = keep(new THREE.SpriteMaterial({ map: whiteHalo, color: new THREE.Color(a.color), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 }));
      const halo = new THREE.Sprite(haloMat);
      halo.scale.setScalar(1.5);
      orb.add(halo);
      // the original agent character, a full-body render standing on its feet
      // loaded as a texture on a camera-facing plane, rendered with the hologram shader
      const bodyMat = holoMat(a.color);
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.visible = false;
      body.renderOrder = 2;
      orb.add(body);
      // faded mirror image on the floor and a soft contact shadow; both stay on the floor in world space
      const reflMat = holoMat(a.color);
      reflMat.uniforms.uRefl.value = 0.42;
      const refl = new THREE.Mesh(bodyGeo, reflMat);
      refl.visible = false;
      scene.add(refl);
      const shadowMat = keep(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0 }));
      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.rotation.x = -Math.PI / 2;
      shadow.renderOrder = -1;
      scene.add(shadow);
      const rigAspect = { value: ART_ASPECT };
      new THREE.TextureLoader().load(artUrl(a.id), (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        keep(tex);
        const img = tex.image as { width?: number; height?: number } | undefined;
        if (img?.width && img?.height) rigAspect.value = img.width / img.height;
        bodyMat.uniforms.map.value = tex;
        reflMat.uniforms.map.value = tex;
        body.visible = true;
        refl.visible = true;
      });
      // ring of light that rises with the hologram sweep
      const scanRingMat = additive({ color: glow(a.color, 2.4), opacity: 0, side: THREE.DoubleSide });
      const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
      scanRing.rotation.x = -Math.PI / 2;
      orb.add(scanRing);
      // motes orbiting the agent while it works
      const motePos = new Float32Array(SPARK_COUNT * 3);
      const moteCol = new Float32Array(SPARK_COUNT * 3);
      const moteSeed = new Float32Array(SPARK_COUNT * 4);
      const rs = rand(101 + AGENTS.indexOf(a) * 17);
      for (let k = 0; k < SPARK_COUNT; k += 1) moteSeed.set([rs() * Math.PI * 2, rs(), rs(), rs()], k * 4);
      const moteGeo = keep(new THREE.BufferGeometry());
      moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
      moteGeo.setAttribute("color", new THREE.BufferAttribute(moteCol, 3));
      const moteMat = keep(
        new THREE.PointsMaterial({ map: moteTex, size: 0.075, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      const motes = new THREE.Points(moteGeo, moteMat);
      motes.frustumCulled = false;
      motes.renderOrder = 3;
      orb.add(motes);
      [core, shellMat, ringMat, haloMat].forEach((m) => (m.visible = false));
      // glowing stage disc under the agent's feet; it travels with the agent
      const stage = new THREE.Group();
      const stageRingMat = additive({ color: glow(a.color, 2.2), opacity: 0, side: THREE.DoubleSide });
      const stageRing = new THREE.Mesh(stageRingGeo, stageRingMat);
      stageRing.rotation.x = -Math.PI / 2;
      stage.add(stageRing);
      const stageOuterMat = additive({ color: glow(a.color, 1.4), opacity: 0, side: THREE.DoubleSide });
      const stageOuter = new THREE.Mesh(stageOuterGeo, stageOuterMat);
      stageOuter.rotation.x = -Math.PI / 2;
      stage.add(stageOuter);
      const stageGlowMat = additive({ map: radialTex("255,255,255", 0.9), color: glow(a.color, 1.2), opacity: 0 });
      const stageGlow = new THREE.Mesh(padDiscGeo, stageGlowMat);
      stageGlow.rotation.x = -Math.PI / 2;
      stageGlow.position.y = -0.002;
      stage.add(stageGlow);
      stage.position.y = 0.004;
      const labelMat = keep(new THREE.SpriteMaterial({ map: labelTex(a), transparent: true, depthWrite: false, opacity: 0 }));
      const label = new THREE.Sprite(labelMat);
      label.scale.set(1.15, 0.315, 1);
      orb.add(label);
      scene.add(group);

      const pad = new THREE.Group();
      const padMat = additive({ color: glow(a.color, 1.4), opacity: 0 });
      const padRing = new THREE.Mesh(padGeo, padMat);
      padRing.rotation.x = -Math.PI / 2;
      pad.add(padRing);
      const padGlowMat = additive({ map: radialTex("255,255,255", 0.8), color: new THREE.Color(a.color), opacity: 0 });
      const padDisc = new THREE.Mesh(padDiscGeo, padGlowMat);
      padDisc.rotation.x = -Math.PI / 2;
      padDisc.position.y = 0.005;
      pad.add(padDisc);
      const columnMat = additive({ map: columnTex, color: glow(a.color, 1.2), opacity: 0, side: THREE.DoubleSide });
      const column = new THREE.Mesh(columnGeo, columnMat);
      column.scale.y = 2.2;
      column.position.y = 1.1;
      column.rotation.x = Math.PI; // gradient bright at the floor
      pad.add(column);
      pad.add(stage); // the stage disc stays at the agent's home spot
      scene.add(pad);

      // energy beam: a hot core, a coloured glow and a soft haze around it
      const beamMat = additive({ color: new THREE.Color(a.color).lerp(new THREE.Color(0xffffff), 0.55).multiplyScalar(2.6), opacity: 0 });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      scene.add(beam);
      const beamGlowMat = additive({ color: glow(a.color, 1.5), opacity: 0 });
      const beamGlow = new THREE.Mesh(beamGlowGeo, beamGlowMat);
      scene.add(beamGlow);
      const beamHazeMat = additive({ color: glow(a.color, 1), opacity: 0 });
      const beamHaze = new THREE.Mesh(beamHazeGeo, beamHazeMat);
      scene.add(beamHaze);
      const packetMat = keep(new THREE.SpriteMaterial({ map: whiteHalo, color: glow(a.color, 2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      const packets = [0, 1, 2, 3, 4, 5].map(() => {
        const p = new THREE.Sprite(packetMat);
        p.scale.setScalar(0.16);
        scene.add(p);
        return p;
      });
      const sparkMat = keep(new THREE.SpriteMaterial({ map: whiteHalo, color: glow(a.color, 2.2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      const spark = new THREE.Sprite(sparkMat);
      scene.add(spark);
      // flare where the beam leaves the agent's hand
      const flareMat = keep(new THREE.SpriteMaterial({ map: whiteHalo, color: glow(a.color, 1.8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      const flare = new THREE.Sprite(flareMat);
      scene.add(flare);
      // impact ripples spreading across the screen glass
      const rippleMats = [0, 1, 2].map(() => additive({ color: glow(a.color, 1.8), opacity: 0, side: THREE.DoubleSide }));
      const ripples = rippleMats.map((m) => {
        const r = new THREE.Mesh(rippleGeo, m);
        scene.add(r);
        return r;
      });

      return {
        stage, stageRingMat, stageOuterMat, stageGlowMat, body, bodyMat,
        get aspect() {
          return rigAspect.value;
        },
        scanRing, scanRingMat, refl, reflMat, shadow, shadowMat, motes, motePos, moteCol, moteSeed, moteMat,
        beamGlow, beamGlowMat, beamHaze, beamHazeMat, flare, flareMat, ripples, rippleMats,
        group, orb, core, shell, shellMat, ring, ring2, ringMat, halo, haloMat, label, labelMat, pad, padMat, padGlowMat, column, columnMat, beam, beamMat, packets, packetMat, spark, sparkMat,
      };
    });

    // ---------- screen drawing ----------
    const agentOf = (stage: StageKey) => AGENTS.find((a) => a.stage === stage) as Agent;

    const drawPanelFrame = (g: CanvasRenderingContext2D, stage: StageKey, p: number, active: boolean) => {
      const [x, y, w, h] = PANELS[stage];
      const a = agentOf(stage);
      if (p <= 0 && !active) {
        g.setLineDash([8, 8]);
        g.lineWidth = 2;
        g.strokeStyle = "rgba(255,255,255,0.1)";
        rr(g, x, y, w, h, 18);
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = "rgba(255,255,255,0.22)";
        g.font = font(500, 18);
        g.textAlign = "center";
        g.fillText(`Waiting for ${a.name}`, x + w / 2, y + h / 2 + 6);
        g.textAlign = "left";
        return false;
      }
      g.fillStyle = "#0C141B";
      rr(g, x, y, w, h, 18);
      g.fill();
      if (active) {
        g.save();
        g.shadowColor = a.css;
        g.shadowBlur = 26;
        g.strokeStyle = a.css;
        g.lineWidth = 3;
        rr(g, x, y, w, h, 18);
        g.stroke();
        g.restore();
      } else {
        g.strokeStyle = "rgba(255,255,255,0.1)";
        g.lineWidth = 2;
        rr(g, x, y, w, h, 18);
        g.stroke();
      }
      g.fillStyle = a.css;
      g.beginPath();
      g.arc(x + 28, y + 32, 6, 0, Math.PI * 2);
      g.fill();
      g.font = font(700, 15);
      g.fillStyle = a.css;
      g.fillText(a.label.toUpperCase(), x + 44, y + 37);
      const lw = g.measureText(a.label.toUpperCase()).width;
      g.font = font(500, 15);
      g.fillStyle = "rgba(255,255,255,0.45)";
      g.fillText(`·  ${a.name}`, x + 52 + lw, y + 37);
      if (p >= 1) {
        g.fillStyle = "#3DDC97";
        g.font = font(700, 14);
        g.textAlign = "right";
        g.fillText("✓ DONE", x + w - 22, y + 37);
        g.textAlign = "left";
      }
      return true;
    };

    const drawResearch = (g: CanvasRenderingContext2D, p: number) => {
      const [x, y, w] = PANELS.research;
      g.font = font(700, 38);
      g.fillStyle = "#FFFFFF";
      g.fillText(Math.round(2140 * easeOut(clamp01(p / 0.6))).toLocaleString("en-US"), x + 26, y + 92);
      g.font = font(500, 16);
      g.fillStyle = "rgba(255,255,255,0.5)";
      g.fillText("tickets analysed", x + 140, y + 90);
      RESEARCH_BARS.forEach(([name, pct], i) => {
        const by = y + 128 + i * 38;
        const q = easeOut(seg(p, 0.08 + i * 0.1, 0.5 + i * 0.1));
        const repeat = i < 4;
        g.font = font(500, 15);
        g.fillStyle = "rgba(255,255,255,0.72)";
        g.fillText(name, x + 26, by + 15);
        const bx = x + 210;
        const bw = w - 300;
        g.fillStyle = "rgba(255,255,255,0.06)";
        rr(g, bx, by, bw, 18, 9);
        g.fill();
        g.fillStyle = repeat ? "#FFD984" : "rgba(255,255,255,0.28)";
        rr(g, bx, by, Math.max(18, bw * (pct / 34) * q), 18, 9);
        if (q > 0) g.fill();
        g.font = font(600, 15);
        g.fillStyle = repeat ? "#FFD984" : "rgba(255,255,255,0.5)";
        if (q > 0.2) g.fillText(`${Math.round(pct * q)}%`, x + w - 74, by + 15);
      });
      const chip = easeOut(seg(p, 0.75, 0.95));
      if (chip > 0) {
        g.globalAlpha = chip;
        g.fillStyle = "rgba(255,217,132,0.14)";
        rr(g, x + w - 250, y + 62, 226, 40, 20);
        g.fill();
        g.strokeStyle = "#FFD984";
        g.lineWidth = 1.5;
        g.stroke();
        g.fillStyle = "#FFD984";
        g.font = font(700, 16);
        g.fillText("68% are repeats", x + w - 222, y + 88);
        g.globalAlpha = 1;
      }
    };

    const drawDesign = (g: CanvasRenderingContext2D, p: number) => {
      const [x, y, w, h] = PANELS.design;
      // blueprint dot grid
      g.fillStyle = "rgba(89,255,241,0.1)";
      for (let gx = x + 24; gx < x + w - 10; gx += 24) {
        for (let gy = y + 60; gy < y + h - 10; gy += 24) g.fillRect(gx, gy, 2, 2);
      }
      const nodes: [string, number, number, number][] = [
        ["Ticket", x + 40, y + 120, 0.0],
        ["AI agent", x + 230, y + 120, 0.25],
        ["Answered", x + 420, y + 120, 0.5],
        ["Your team", x + 230, y + 240, 0.7],
      ];
      const nw = 140;
      const nh = 56;
      const link = (x1: number, y1: number, x2: number, y2: number, q: number, dashed = false) => {
        if (q <= 0) return;
        g.save();
        g.strokeStyle = dashed ? "rgba(89,255,241,0.55)" : "#59FFF1";
        g.lineWidth = 2.5;
        if (dashed) g.setLineDash([7, 6]);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x1 + (x2 - x1) * q, y1 + (y2 - y1) * q);
        g.stroke();
        if (q >= 1) {
          const ang = Math.atan2(y2 - y1, x2 - x1);
          g.setLineDash([]);
          g.fillStyle = dashed ? "rgba(89,255,241,0.7)" : "#59FFF1";
          g.beginPath();
          g.moveTo(x2, y2);
          g.lineTo(x2 - 11 * Math.cos(ang - 0.45), y2 - 11 * Math.sin(ang - 0.45));
          g.lineTo(x2 - 11 * Math.cos(ang + 0.45), y2 - 11 * Math.sin(ang + 0.45));
          g.closePath();
          g.fill();
        }
        g.restore();
      };
      link(x + 40 + nw, y + 148, x + 230, y + 148, seg(p, 0.15, 0.3));
      link(x + 230 + nw, y + 148, x + 420, y + 148, seg(p, 0.4, 0.55));
      link(x + 300, y + 176, x + 300, y + 240, seg(p, 0.62, 0.75), true);
      nodes.forEach(([name, nx, ny, at], i) => {
        const q = easeOut(seg(p, at, at + 0.18));
        if (q <= 0) return;
        g.globalAlpha = q;
        const isAi = i === 1;
        g.fillStyle = isAi ? "rgba(89,255,241,0.14)" : "rgba(255,255,255,0.03)";
        rr(g, nx, ny + (1 - q) * 10, nw, nh, 12);
        g.fill();
        g.strokeStyle = isAi ? "#59FFF1" : "rgba(89,255,241,0.6)";
        g.lineWidth = 2;
        if (i === 3) g.setLineDash([6, 5]);
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = isAi ? "#59FFF1" : "#DDF7F6";
        g.font = font(600, 17);
        g.textAlign = "center";
        g.fillText(name, nx + nw / 2, ny + (1 - q) * 10 + 35);
        g.textAlign = "left";
        g.globalAlpha = 1;
      });
      const note = easeOut(seg(p, 0.82, 1));
      if (note > 0) {
        g.globalAlpha = note;
        g.font = font(500, 14);
        g.fillStyle = "rgba(255,255,255,0.5)";
        g.fillText("Edge cases → a person", x + 392, y + 274);
        g.globalAlpha = 1;
      }
    };

    const tokenColor = (tok: string) => {
      if (/^["'].*/.test(tok)) return "#9FE6A0";
      if (/^(const|async|return|if)$/.test(tok)) return "#F06BFF";
      if (/^[0-9.]+$/.test(tok)) return "#FFD984";
      if (/^[A-Za-z_]+$/.test(tok)) return "#D9E6EE";
      return "rgba(255,255,255,0.5)";
    };
    const drawBuild = (g: CanvasRenderingContext2D, p: number, t: number) => {
      const [x, y, w] = PANELS.build;
      g.fillStyle = "rgba(255,255,255,0.03)";
      g.fillRect(x + 2, y + 56, w - 4, 1);
      let budget = Math.floor(CODE_CHARS * clamp01(p / 0.92));
      let cx = 0;
      let cy = 0;
      g.font = font(500, 16);
      const mono = `500 16px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      CODE.forEach((line, i) => {
        const ly = y + 86 + i * 23.5;
        g.font = mono;
        g.fillStyle = "rgba(255,255,255,0.22)";
        g.textAlign = "right";
        g.fillText(String(i + 1), x + 46, ly);
        g.textAlign = "left";
        if (budget <= 0) return;
        let lx = x + 62;
        const toks = line.match(/"[^"]*"|[A-Za-z_]+|[0-9.]+|\s+|./g) || [];
        for (const tok of toks) {
          if (budget <= 0) break;
          const part = tok.slice(0, budget);
          budget -= part.length;
          g.fillStyle = tokenColor(tok);
          g.fillText(part, lx, ly);
          lx += g.measureText(part).width;
        }
        budget -= 1; // newline
        cx = lx;
        cy = ly;
      });
      if (p > 0 && p < 1 && Math.floor(t * 3) % 2 === 0) {
        g.fillStyle = "#F06BFF";
        g.fillRect(cx + 2, cy - 15, 2, 19);
      }
      const ok = easeOut(seg(p, 0.92, 1));
      if (ok > 0) {
        g.globalAlpha = ok;
        g.fillStyle = "rgba(240,107,255,0.14)";
        rr(g, x + w - 196, y + 16, 174, 32, 16);
        g.fill();
        g.fillStyle = "#F06BFF";
        g.font = font(700, 13);
        g.fillText("BUILD PASSING", x + w - 170, y + 37);
        g.globalAlpha = 1;
      }
    };

    const drawLaunch = (g: CanvasRenderingContext2D, p: number) => {
      const [x, y, w] = PANELS.launch;
      const items = ["Website chat", "Email inbox", "Helpdesk sync", "Monitoring"];
      items.forEach((name, i) => {
        const iy = y + 78 + i * 56;
        const q = seg(p, 0.05 + i * 0.2, 0.25 + i * 0.2);
        const done = q >= 1;
        g.strokeStyle = done ? "#B896FF" : "rgba(255,255,255,0.18)";
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(x + 36, iy + 12, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (done ? 1 : q));
        g.stroke();
        if (done) {
          g.fillStyle = "rgba(184,150,255,0.25)";
          g.beginPath();
          g.arc(x + 36, iy + 12, 13, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = "#FFFFFF";
          g.lineWidth = 2.5;
          g.beginPath();
          g.moveTo(x + 30, iy + 12);
          g.lineTo(x + 35, iy + 17);
          g.lineTo(x + 43, iy + 7);
          g.stroke();
        }
        g.font = font(600, 16);
        g.fillStyle = done ? "#FFFFFF" : "rgba(255,255,255,0.5)";
        g.fillText(name, x + 60, iy + 10);
        g.font = font(600, 12);
        g.fillStyle = done ? "#B896FF" : "rgba(255,255,255,0.32)";
        g.fillText(done ? "LIVE" : q > 0 ? "DEPLOYING…" : "QUEUED", x + 60, iy + 29);
      });
      if (p >= 1) {
        g.fillStyle = "#B896FF";
        g.font = font(600, 13);
        g.fillText("v1.0 deployed", x + w - 118, y + 312);
      }
    };

    const drawTest = (g: CanvasRenderingContext2D, p: number) => {
      const [x, y, w] = PANELS.test;
      const n = Math.round(1000 * easeInOut(p));
      g.font = font(700, 40);
      g.fillStyle = "#FFFFFF";
      g.fillText(n.toLocaleString("en-US"), x + 24, y + 108);
      g.font = font(500, 15);
      g.fillStyle = "rgba(255,255,255,0.5)";
      g.fillText("/ 1,000 tickets passed", x + 24, y + 134);
      g.fillStyle = "rgba(255,255,255,0.08)";
      rr(g, x + 24, y + 152, w - 48, 12, 6);
      g.fill();
      g.fillStyle = "#66D8FF";
      if (p > 0) {
        rr(g, x + 24, y + 152, Math.max(12, (w - 48) * easeInOut(p)), 12, 6);
        g.fill();
      }
      for (let i = 0; i < 40; i += 1) {
        const col = i % 10;
        const row = Math.floor(i / 10);
        const on = easeInOut(p) * 40 > i;
        g.fillStyle = on ? "#3DDC97" : "rgba(255,255,255,0.1)";
        g.beginPath();
        g.arc(x + 34 + col * 25, y + 196 + row * 25, 7, 0, Math.PI * 2);
        g.fill();
      }
      if (p >= 1) {
        g.fillStyle = "#3DDC97";
        g.font = font(700, 14);
        g.fillText("ALL TESTS PASSED", x + 24, y + 312);
      }
    };

    const drawResult = (g: CanvasRenderingContext2D, rp: number) => {
      if (rp <= 0) return;
      g.fillStyle = `rgba(4,8,12,${0.82 * easeOut(clamp01(rp / 0.3))})`;
      g.fillRect(0, 64, SW, SH - 64);
      const q = easeOut(seg(rp, 0.05, 0.4));
      const cx = 170;
      const cy = 110 + (1 - q) * 30;
      const cw = SW - 340;
      g.globalAlpha = q;
      g.fillStyle = "#0B141B";
      rr(g, cx, cy, cw, 580, 28);
      g.fill();
      g.save();
      g.shadowColor = "#3DDC97";
      g.shadowBlur = 30;
      g.strokeStyle = "rgba(61,220,151,0.7)";
      g.lineWidth = 2.5;
      rr(g, cx, cy, cw, 580, 28);
      g.stroke();
      g.restore();
      g.textAlign = "center";
      g.font = font(700, 15);
      g.fillStyle = "rgba(255,255,255,0.5)";
      g.fillText("BEFORE  VS  AFTER", SW / 2, cy + 58);
      const pct = Math.round(60 * easeOut(seg(rp, 0.15, 0.6)));
      g.font = font(800, 84);
      g.fillStyle = "#3DDC97";
      g.fillText(`${pct}%`, SW / 2 - 170, cy + 158);
      g.font = font(700, 34);
      g.fillStyle = "#FFFFFF";
      g.textAlign = "left";
      g.fillText("less manual work", SW / 2 - 70, cy + 148);
      const rows: [string, string, string, number, number][] = [
        ["Tickets handled by people / day", "500", "200", 1, 0.4],
        ["Average first reply", "4 h", "38 s", 1, 0.08],
        ["Support hours", "9 to 6", "24/7", 0.38, 1],
      ];
      rows.forEach(([name, before, after, bw, aw], i) => {
        const rq = easeOut(seg(rp, 0.3 + i * 0.12, 0.6 + i * 0.12));
        const ry = cy + 220 + i * 104;
        g.globalAlpha = q * rq;
        g.font = font(600, 17);
        g.fillStyle = "rgba(255,255,255,0.72)";
        g.fillText(name, cx + 60, ry);
        const barX = cx + 60;
        const barW = cw - 300;
        g.fillStyle = "rgba(255,255,255,0.2)";
        rr(g, barX, ry + 16, Math.max(10, barW * bw * rq), 14, 7);
        g.fill();
        g.fillStyle = "#3DDC97";
        rr(g, barX, ry + 40, Math.max(10, barW * aw * rq), 14, 7);
        g.fill();
        g.font = font(600, 15);
        g.fillStyle = "rgba(255,255,255,0.55)";
        g.fillText(`Before  ${before}`, cx + cw - 220, ry + 29);
        g.fillStyle = "#3DDC97";
        g.fillText(`After  ${after}`, cx + cw - 220, ry + 53);
      });
      g.globalAlpha = q;
      g.textAlign = "center";
      g.font = font(500, 13);
      g.fillStyle = "rgba(255,255,255,0.35)";
      g.fillText("Illustrative example", SW / 2, cy + 556);
      g.textAlign = "left";
      g.globalAlpha = 1;
    };

    let lastScreenKey = "";
    const drawScreen = (t: number) => {
      if (!sg) return;
      const works = AGENTS.map((a) => stageWork(a.stage, t));
      const activeStage = AGENTS.find((a) => t >= T[a.stage] && t < STAGE_END[a.stage])?.stage ?? null;
      const rp = seg(t, T.result + 0.2, T.exit);
      const blink = Math.floor(t * 3) % 2;
      const reveals = AGENTS.map((a) => easeOut(seg(t, T[a.stage] + MOVE - 0.05, T[a.stage] + MOVE + 0.5)));
      const flashes = AGENTS.map((a) => {
        const doneAt = STAGE_END[a.stage] - MOVE - 0.15;
        return t >= doneAt ? 1 - easeOut(seg(t, doneAt, doneAt + 0.7)) : 0;
      });
      const key = `${works.map((w) => w.toFixed(3)).join(",")}|${reveals.map((v) => v.toFixed(3)).join(",")}|${flashes.map((v) => v.toFixed(2)).join(",")}|${activeStage}|${rp.toFixed(3)}|${blink}`;
      if (key === lastScreenKey) return;
      lastScreenKey = key;

      const g = sg;
      g.setTransform(screenScale, 0, 0, screenScale, 0, 0);
      g.fillStyle = "#070C11";
      g.fillRect(0, 0, SW, SH);
      // top bar
      g.fillStyle = "#0B1218";
      g.fillRect(0, 0, SW, 64);
      g.fillStyle = "rgba(255,255,255,0.06)";
      g.fillRect(0, 63, SW, 1);
      ["#FF6B6B", "#FFD984", "#3DDC97"].forEach((c, i) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(30 + i * 22, 32, 6, 0, Math.PI * 2);
        g.fill();
      });
      g.font = font(600, 19);
      g.fillStyle = "rgba(255,255,255,0.86)";
      g.fillText("Exilence Studio", 110, 39);
      g.font = font(500, 19);
      g.fillStyle = "rgba(255,255,255,0.4)";
      g.fillText("/  AI support agent", 262, 39);
      const act = activeStage ? agentOf(activeStage) : null;
      const pill = rp > 0 ? "LIVE · ALL AGENTS" : act ? `${act.label.toUpperCase()} · ${act.name.toUpperCase()}` : "BRIEF RECEIVED";
      const pillColor = rp > 0 ? "#3DDC97" : act ? act.css : "#59FFF1";
      g.font = font(700, 13);
      const pw = g.measureText(pill).width + 44;
      g.fillStyle = "rgba(255,255,255,0.04)";
      rr(g, SW - pw - 24, 16, pw, 32, 16);
      g.fill();
      g.strokeStyle = pillColor;
      g.lineWidth = 1.5;
      g.stroke();
      g.fillStyle = pillColor;
      g.beginPath();
      g.arc(SW - pw - 6, 32, 4.5, 0, Math.PI * 2);
      if (blink || rp > 0) g.fill();
      g.fillText(pill, SW - pw + 6, 37);

      AGENTS.forEach((a, i) => {
        const active = activeStage === a.stage;
        const r = reveals[i];
        if (r <= 0) {
          drawPanelFrame(g, a.stage, 0, false);
          return;
        }
        const [px, py, pw, ph] = PANELS[a.stage];
        // the panel materialises behind a scan line that wipes down from its top edge
        g.save();
        if (r < 1) {
          g.beginPath();
          g.rect(px - 30, py - 30, pw + 60, 30 + ph * r);
          g.clip();
        }
        const shown = drawPanelFrame(g, a.stage, works[i], active);
        if (shown) {
          if (a.stage === "research") drawResearch(g, works[i]);
          if (a.stage === "design") drawDesign(g, works[i]);
          if (a.stage === "build") drawBuild(g, works[i], t);
          if (a.stage === "launch") drawLaunch(g, works[i]);
          if (a.stage === "test") drawTest(g, works[i]);
        }
        g.restore();
        if (r < 1) {
          const ly = py + ph * r;
          const lg = g.createLinearGradient(px, 0, px + pw, 0);
          lg.addColorStop(0, "rgba(255,255,255,0)");
          lg.addColorStop(0.5, a.css);
          lg.addColorStop(1, "rgba(255,255,255,0)");
          g.save();
          g.globalAlpha = Math.sin(Math.PI * r);
          g.fillStyle = a.css;
          g.globalAlpha *= 0.08;
          g.fillRect(px, py, pw, ph * r);
          g.globalAlpha = Math.sin(Math.PI * r);
          g.shadowColor = a.css;
          g.shadowBlur = 24;
          g.fillStyle = lg;
          g.fillRect(px, ly - 2, pw, 4);
          g.restore();
        }
        // a short green pulse around the panel when the agent finishes
        if (flashes[i] > 0) {
          g.save();
          g.globalAlpha = flashes[i];
          g.shadowColor = "#3DDC97";
          g.shadowBlur = 34 * flashes[i];
          g.strokeStyle = "#3DDC97";
          g.lineWidth = 3;
          rr(g, px, py, pw, ph, 18);
          g.stroke();
          g.restore();
        }
      });
      drawResult(g, rp);
      // faint scanlines
      g.fillStyle = "rgba(255,255,255,0.018)";
      for (let sy = 0; sy < SH; sy += 4) g.fillRect(0, sy, SW, 1);
      screenTex.needsUpdate = true;
    };

    // Where each agent's beam lands on the screen while it works.
    const beamTarget = (stage: StageKey, p: number, t: number, out: THREE.Vector3) => {
      const [x, y, w, h] = PANELS[stage];
      const cx = x + w * (0.18 + 0.64 * p);
      const cy = y + h * (0.5 + 0.22 * Math.sin(p * Math.PI * 4 + t * 2));
      return screenPoint(cx, cy, out);
    };

    // ---------- HTML: steps and caption ----------
    const stepEls = Array.from(stepsEl.querySelectorAll<HTMLLIElement>("li"));
    const stepFills = stepEls.map((li) => li.querySelector("b"));
    const stepState: string[] = stepEls.map(() => "");
    const stepFill: number[] = stepEls.map(() => -1);
    let captionIndex = -1;
    let typed = -1;

    const updateHud = (t: number) => {
      STEPS.forEach((s, i) => {
        const state = t >= s.end ? "is-done" : t >= s.start ? "is-active" : "";
        if (state !== stepState[i]) {
          stepState[i] = state;
          stepEls[i].className = `bsi-step ${state}`;
        }
        const f = Math.round(seg(t, s.start, s.end - 0.05) * 100) / 100;
        if (f !== stepFill[i] && stepFills[i]) {
          stepFill[i] = f;
          (stepFills[i] as HTMLElement).style.transform = `scaleX(${f})`;
        }
      });
      let ci = 0;
      CAPTIONS.forEach((c, i) => {
        if (t >= c.at) ci = i;
      });
      const cap = CAPTIONS[ci];
      if (ci !== captionIndex) {
        captionIndex = ci;
        typed = -1;
        const agent = cap.agent ? AGENTS.find((a) => a.id === cap.agent) : null;
        const color = agent ? agent.css : ci === CAPTIONS.length - 1 ? "#3DDC97" : "#59FFF1";
        captionEl.style.setProperty("--c", color);
        whoEl.textContent = cap.who;
        roleEl.textContent = cap.role;
        if (agent) {
          avatarEl.src = artUrl(agent.id);
          avatarEl.className = "";
        } else {
          avatarEl.src = "/brand/exilence-mark.webp";
          avatarEl.className = "is-mark";
        }
      }
      const n = Math.min(cap.line.length, Math.max(0, Math.floor((t - cap.at - 0.1) * TYPE_SPEED)));
      if (n !== typed) {
        typed = n;
        lineEl.textContent = cap.line.slice(0, n);
      }
    };

    // ---------- per-frame update (pure function of time, so any moment can be re-rendered) ----------
    const tmpA = new THREE.Vector3();
    const tmpB = new THREE.Vector3();
    const tmpC = new THREE.Vector3();
    const tmpF = new THREE.Vector3();
    const tmpN = new THREE.Vector3();
    const tmpDir = new THREE.Vector3();
    const camPos = new THREE.Vector3();
    const lookAt = new THREE.Vector3();

    const update = (t: number) => {
      const envOn = easeOut(seg(t, 0, 0.9));
      gridMat.opacity = 0.22 * envOn;
      platformMat.opacity = 0.32 * envOn;
      ringMats.forEach((m, i) => {
        m.opacity = (0.55 - i * 0.12) * easeOut(seg(t, 0.15 + i * 0.12, 0.7 + i * 0.12));
      });
      tickMat.opacity = 0.7 * envOn;
      rings.rotation.y = t * 0.06;
      starMat.opacity = 0.85 * envOn;
      stars.rotation.y = t * 0.008;
      dustMat.opacity = 0.75 * envOn;
      dust.rotation.y = t * 0.02;
      dust.position.y = (t * 0.06) % 1;

      const floor = L.floor;
      grid.position.y = floor;
      platform.position.y = floor + 0.004;
      rings.position.y = floor + 0.008;

      // screen powers on like a CRT, then breathes a little
      const on = easeOut(seg(t, T.screenOn, T.screenOn + 0.55));
      screenMat.opacity = on;
      screenGroup.scale.set(1, Math.max(0.015, on), 1);
      edgeMat.opacity = 0.25 * on + 0.08 * Math.sin(t * 2.2) * on;
      spill.position.set(S.x, floor + 0.01, 0.9);
      spillMat.opacity = 0.35 * on;
      drawScreen(t);

      const gatherK = easeInOut(seg(t, T.result, T.result + 1.0));

      // camera: dolly in, gentle orbit, lean towards whoever is working, then fly into the screen
      let focusW = 0;
      tmpF.set(0, 0, 0);
      AGENTS.forEach((a, i) => {
        const s = T[a.stage];
        const e = STAGE_END[a.stage];
        const f = (easeInOut(seg(t, s, s + MOVE + 0.35)) - easeInOut(seg(t, e - MOVE - 0.35, e))) * (1 - gatherK);
        focusW += f;
        tmpF.addScaledVector(L.work[i], f);
      });
      const intro = easeOut(seg(t, 0, 2.2));
      const fly = easeIn(seg(t, T.exit, T.end));
      const az = -0.2 * (1 - intro) + 0.035 * Math.sin(t * 0.35) - 0.03 + tmpF.x * 0.02;
      const el = 0.19 + 0.08 * (1 - intro) - 0.015 * focusW;
      const dist = L.dist * (1.32 - 0.32 * intro) * (1 - 0.06 * gatherK) * (1 - 0.05 * focusW);
      camPos.set(Math.sin(az) * Math.cos(el) * dist, L.lookY + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
      lookAt.set(tmpF.x * 0.2, L.lookY + (tmpF.y - L.lookY * focusW) * 0.12, 0);
      if (fly > 0) {
        camPos.lerp(tmpA.set(S.x, S.y, S.z + 1.1), fly);
        lookAt.lerp(S, fly);
      }
      camera.position.copy(camPos);
      camera.lookAt(lookAt);
      if (bloom) bloom.strength = 0.6 + 0.5 * fly + 0.12 * focusW;

      rigs.forEach((rig, i) => {
        const a = AGENTS[i];
        const appearAt = T.ignite + i * 0.25;
        const reveal = seg(t, appearAt, appearAt + REVEAL);
        const sweep = easeInOut(reveal);
        const shown = clamp01(reveal * 6);
        const s = T[a.stage];
        const e = STAGE_END[a.stage];
        const fwd = easeInOut(seg(t, s, s + MOVE)) - easeInOut(seg(t, e - MOVE, e));
        const home = L.homes[i];
        // a small hop while stepping forward or back
        const hop = (Math.sin(Math.PI * seg(t, s, s + MOVE)) + Math.sin(Math.PI * seg(t, e - MOVE, e))) * 0.2 + fwd * Math.sin(t * 2.2 + i) * 0.05;
        tmpA.copy(home).lerp(L.work[i], fwd);
        tmpA.lerp(L.gather[i], gatherK);
        tmpA.y += hop;
        tmpA.z += Math.sin(Math.PI * fwd) * 0.5; // arc out in front of the screen on the way
        rig.orb.position.copy(tmpA);
        const done = t >= e;
        const working = fwd * (1 - gatherK);
        const ch = L.charH * (1 + (portrait ? -0.14 : 0.08) * fwd);
        const bw = ch * rig.aspect;
        // mirror the art so the agent turns towards the middle (at home) or the screen (at work);
        // crossing the middle squeezes the width through zero, which reads as the agent turning round
        const native = FACE[a.id];
        const towards = -tmpA.x * native;
        const mirror = native === 0 ? 1 : Math.sin(Math.PI / 2 * Math.max(-1, Math.min(1, towards / 0.45)));
        const breathe = 1 + 0.007 * Math.sin(t * 1.7 + i * 1.3);
        rig.body.scale.set(bw * mirror, ch * breathe, 1);
        rig.body.position.z = 0.08; // stands a touch in front of its disc, so the two shift against each other as the camera moves
        // billboard: turn to the camera around the vertical axis only, so the feet stay planted
        const yaw = Math.atan2(camera.position.x - tmpA.x, camera.position.z - tmpA.z);
        rig.body.rotation.y = yaw;
        // reflection: the same art flipped about the floor, fading with height above it
        const lift = Math.max(0, tmpA.y - floor);
        const reflK = 1 - clamp01(lift / 1.1);
        rig.refl.position.set(tmpA.x, 2 * floor - tmpA.y, tmpA.z + 0.08);
        rig.refl.scale.set(bw * mirror, -ch * breathe, 1);
        rig.refl.rotation.y = yaw;
        const ru = rig.reflMat.uniforms;
        // contact shadow: shrinks and fades as the agent rises
        rig.shadow.position.set(tmpA.x, floor + 0.006, tmpA.z + 0.05);
        rig.shadow.scale.set(bw * 0.95 * (1 + lift * 0.4), bw * 0.42 * (1 + lift * 0.4), 1);
        const intensity = Math.max(0.45 + 0.55 * fwd, done ? 0.75 : 0.45, gatherK);
        const u = rig.bodyMat.uniforms;
        u.reveal.value = sweep;
        u.opacity.value = shown;
        u.bright.value = 0.55 + 0.45 * intensity;
        u.uActive.value = working;
        u.time.value = t + i * 1.3;
        ru.reveal.value = sweep;
        ru.bright.value = u.bright.value;
        ru.uActive.value = 0;
        ru.time.value = u.time.value;
        ru.opacity.value = shown * reflK;
        rig.refl.visible = Boolean(ru.map.value) && reflK > 0.01;
        rig.shadowMat.opacity = 0.75 * shown * sweep * (1 - clamp01(lift / 1.6));
        rig.halo.position.set(0, ch * 0.55, -0.3);
        rig.haloMat.opacity = (0.12 + 0.35 * intensity) * shown;
        rig.halo.scale.setScalar(ch * (1.05 + 0.25 * intensity) + 0.04 * Math.sin(t * 5 + i));
        rig.label.position.set(0, ch + 0.22, 0);

        // hologram entrance: a ring of light climbs with the sweep line inside a light column
        const pulse = Math.sin(Math.PI * reveal);
        rig.scanRing.visible = pulse > 0.001;
        if (rig.scanRing.visible) {
          const lineY = clamp01(sweep * 1.16 - 0.08) * ch * (1 - ART_FEET);
          rig.scanRing.position.set(0, lineY, 0);
          rig.scanRing.scale.setScalar(bw * 0.42 * (1 + 0.15 * (1 - sweep)));
          rig.scanRingMat.opacity = 0.9 * pulse;
        }

        // the agent's glowing stage disc stays put; it dims while its agent is away
        const away = fwd * (1 - gatherK);
        rig.stage.scale.setScalar(L.charH / 1.6);
        const lit = Math.max(done ? 0.75 : 0.5, gatherK) * (1 - 0.55 * away);
        rig.stageRingMat.opacity = shown * (0.35 + 0.65 * lit) + 0.5 * pulse;
        rig.stageOuterMat.opacity = shown * (0.15 + 0.45 * lit) * (0.8 + 0.2 * Math.sin(t * 4 + i)) + 0.4 * pulse;
        rig.stageGlowMat.opacity = shown * (0.25 + 0.55 * lit) + 0.5 * pulse;
        rig.labelMat.opacity = portrait ? 0 : shown * (1 - clamp01(fwd * 4)) * (1 - gatherK);

        // pedestal stays at home; its light column only shows while the agent materialises
        rig.pad.position.set(home.x, floor + 0.012, home.z);
        rig.padMat.opacity = 0;
        rig.padGlowMat.opacity = 0;
        rig.columnMat.opacity = 0.2 * pulse;
        rig.column.visible = pulse > 0.001;
        rig.column.scale.set(bw * 0.8, ch * 1.25, bw * 0.8);
        rig.column.position.y = ch * 0.625;

        // motes spiralling up around the agent while it works (and briefly as it appears)
        const moteK = Math.max(working, pulse * 0.6, gatherK * 0.25);
        rig.motes.visible = moteK > 0.01;
        if (rig.motes.visible) {
          for (let k = 0; k < SPARK_COUNT; k += 1) {
            const a0 = rig.moteSeed[k * 4];
            const r0 = rig.moteSeed[k * 4 + 1];
            const y0 = rig.moteSeed[k * 4 + 2];
            const sp = rig.moteSeed[k * 4 + 3];
            const yf = (y0 + t * (0.1 + 0.16 * sp)) % 1;
            const ang = a0 + t * (0.5 + 0.8 * sp) * (k % 2 ? 1 : -1);
            const rad = bw * (0.3 + 0.24 * r0) * (1 - 0.35 * yf);
            rig.motePos[k * 3] = Math.cos(ang) * rad;
            rig.motePos[k * 3 + 1] = ch * (0.04 + 0.98 * yf);
            rig.motePos[k * 3 + 2] = Math.sin(ang) * rad * 0.55;
            const f = Math.sin(Math.PI * yf) * (0.55 + 0.45 * Math.sin(t * 6 + k * 1.7));
            rig.moteCol[k * 3] = f;
            rig.moteCol[k * 3 + 1] = f;
            rig.moteCol[k * 3 + 2] = f;
          }
          (rig.motes.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
          (rig.motes.geometry.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true;
          rig.moteMat.opacity = moteK;
          rig.moteMat.size = 0.06 + 0.03 * working;
        }

        // the beam leaves from the agent's chest, on the side facing the screen
        const sideX = L.work[i].x < 0 ? 1 : -1;
        tmpA.y += ch * 0.58;
        tmpA.x += sideX * bw * 0.16;

        // energy beam to the screen while working: it shoots out, then streams packets
        const beamOn = seg(t, s + MOVE - 0.1, s + MOVE + 0.1) * (1 - seg(t, e - MOVE - 0.15, e - MOVE));
        const grow = easeOut(seg(t, s + MOVE - 0.1, s + MOVE + 0.18));
        const p = stageWork(a.stage, t);
        const beamVisible = beamOn > 0.001;
        rig.beam.visible = beamVisible;
        rig.beamGlow.visible = beamVisible;
        rig.beamHaze.visible = beamVisible;
        rig.spark.visible = beamVisible;
        rig.flare.visible = beamVisible;
        rig.packets.forEach((pk) => (pk.visible = beamVisible));
        rig.ripples.forEach((r) => (r.visible = beamVisible && grow >= 1));
        if (beamVisible) {
          beamTarget(a.stage, p, t, tmpB);
          tmpDir.subVectors(tmpB, tmpA);
          const len = tmpDir.length();
          tmpN.copy(tmpDir).normalize();
          tmpC.copy(tmpA).addScaledVector(tmpDir, grow);
          const throb = 1 + 0.22 * Math.sin(t * 9 + i);
          [rig.beam, rig.beamGlow, rig.beamHaze].forEach((m, k) => {
            m.position.copy(tmpA).addScaledVector(tmpDir, grow * 0.5);
            m.quaternion.setFromUnitVectors(up, tmpN);
            const w = k === 0 ? throb : 1 + (throb - 1) * (k + 1);
            m.scale.set(w, Math.max(0.001, len * grow), w);
          });
          rig.beamMat.opacity = 0.95 * beamOn;
          rig.beamGlowMat.opacity = 0.42 * beamOn * (0.85 + 0.15 * Math.sin(t * 13 + i));
          rig.beamHazeMat.opacity = 0.12 * beamOn;
          rig.packets.forEach((pk, k) => {
            const f = (t * 1.3 + k / rig.packets.length) % 1;
            pk.visible = f < grow;
            pk.position.copy(tmpA).addScaledVector(tmpDir, f);
            pk.scale.setScalar(0.06 + 0.1 * Math.sin(Math.PI * f));
          });
          rig.packetMat.opacity = beamOn;
          const impact = grow >= 1 ? 1 - seg(t, s + MOVE + 0.18, s + MOVE + 0.7) : 0;
          rig.spark.position.copy(tmpC);
          rig.spark.scale.setScalar((0.34 + 0.12 * Math.sin(t * 14)) * (0.4 + 0.6 * grow) + impact * 0.45);
          rig.sparkMat.opacity = beamOn;
          rig.flare.position.copy(tmpA);
          rig.flare.scale.setScalar(0.28 + 0.08 * Math.sin(t * 11 + i));
          rig.flareMat.opacity = 0.85 * beamOn;
          rig.ripples.forEach((r, k) => {
            const f = (t * 1.1 + k / rig.ripples.length) % 1;
            r.position.set(tmpB.x, tmpB.y, tmpB.z + 0.004);
            r.scale.setScalar(0.04 + 0.26 * easeOut(f));
            rig.rippleMats[k].opacity = beamOn * (1 - f) * (1 - f) * 0.55;
          });
        }
      });

      root.style.opacity = String(1 - easeInOut(seg(t, T.fade, T.end)));
      updateHud(t);
    };

    const render = () => {
      if (composer) composer.render();
      else renderer.render(scene, camera);
    };

    // ---------- resize / lifecycle ----------
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      portrait = w / h < 0.9;
      L = layout();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      composer?.setSize(w, h);
      scene.fog = new THREE.FogExp2(BG, 0.42 / L.dist);
    };
    onResize();
    window.addEventListener("resize", onResize);

    let raf = 0;
    let disposed = false;
    let t = startAt;
    let last = performance.now();
    let readySent = false;
    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.25, (now - last) / 1000); // keeps real time on slow GPUs, absorbs tab switches
      last = now;
      if (!debug) t += dt;
      update(t);
      render();
      if (!readySent) {
        readySent = true;
        onReadyRef.current?.();
      }
      if (t >= T.end) {
        finish(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const debugApi = {
      duration: T.end,
      seek: (sec: number) => {
        t = sec;
        lastScreenKey = "";
        update(t);
        render();
      },
      finish: () => finish(true),
    };
    if (debug) (window as unknown as { __exilenceBuildStage?: typeof debugApi }).__exilenceBuildStage = debugApi;

    cleanupRef.current = () => {
      disposed = true;
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose());
      composer?.dispose();
      renderer.dispose();
    };

    return () => {
      cleanupRef.current();
      document.documentElement.classList.remove("ai-team-intro-active");
    };
  }, [portalTarget, finish]);

  if (!portalTarget) return null;

  return createPortal(
    <div ref={rootRef} className="bsi-root" data-nosnippet role="dialog" aria-label="Exilence intro: the AI team builds a product">
      <style>{INTRO_CSS}</style>
      <canvas ref={canvasRef} className="bsi-canvas" aria-hidden="true" />
      <div className="bsi-vignette" aria-hidden="true" />
      <div className="bsi-top">
        <div className="bsi-brand">
          <img className="bsi-logo" src="/logo.png" alt="Exilence" />
          <span className="bsi-kicker">
            <i />
            The build stage
          </span>
        </div>
        <button type="button" className="bsi-skip" onClick={() => finish(true)}>
          Skip intro
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
      <ol ref={stepsRef} className="bsi-steps" aria-hidden="true">
        {STEPS.map((s, i) => (
          <li key={s.key} className="bsi-step" style={{ ["--c" as string]: s.css }}>
            <span className="bsi-n">{String(i + 1).padStart(2, "0")}</span>
            <i>
              <b />
            </i>
            <span>{s.label}</span>
          </li>
        ))}
      </ol>
      <div ref={captionRef} className="bsi-caption">
        <div className="bsi-avatar">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={avatarRef} src="/brand/exilence-mark.webp" alt="" className="is-mark" />
        </div>
        <div className="bsi-text">
          <div className="bsi-who">
            <b ref={whoRef}>Exilence</b>
            <span ref={roleRef}>AI build team</span>
          </div>
          <div className="bsi-line" aria-live="polite">
            <span ref={lineRef} />
            <span className="bsi-caret" />
          </div>
        </div>
      </div>
    </div>,
    portalTarget
  );
}
