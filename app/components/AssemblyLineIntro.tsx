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
 * "Assembly Line" intro (about 20 s, skippable).
 *
 * A dark command centre with a blank product screen. A client brief lands and tickets pile up.
 * Then each Exilence agent materialises on their pedestal (hologram scan), walks up to the screen
 * and assembles their part of an AI support system: Aurora finds the pattern, Atom blueprints it,
 * Nexa codes it, Sage takes it live, Lumi tests it. The team lights up around the result and the
 * camera pushes through the screen into the site.
 *
 * Agents are flat renders drawn as Y-axis billboards with a floor shadow, a faint floor reflection
 * and a scanline entrance shader. Edit the story in STAGES / AGENTS and the timing in T (seconds).
 * Review frame by frame: /?intro=replay&introdebug=1&introat=9 (or __exilenceAssembly.seek(9)).
 */

type AgentId = "aurora" | "atom" | "nexa" | "sage" | "lumi";
type StageKey = "open" | "brief" | "research" | "design" | "build" | "launch" | "test" | "result";

const ART_VERSION = "final-agents-v6";
const artUrl = (id: AgentId) => `/agents/final/${id}-final.webp?v=${ART_VERSION}`;
const ART_ASPECT = 880 / 1100; // art canvases are 880x1100, feet about 3.2% above the bottom edge
const ART_FEET = 0.032;

type Agent = {
  id: AgentId;
  name: string;
  role: string;
  stage: StageKey;
  color: number;
  css: string;
  side: -1 | 0 | 1; // where they work: left of the screen, centre below it, right of it
  flip: boolean; // mirror the art so their tool faces the screen
  hands: [number, number][]; // where their tool is in the art (u, v from bottom-left); beams start here
};

const AGENTS: Agent[] = [
  { id: "aurora", name: "Aurora", role: "Research", stage: "research", color: 0xffd984, css: "#FFD984", side: -1, flip: true, hands: [[0.13, 0.84]] },
  { id: "atom", name: "Atom", role: "Architecture", stage: "design", color: 0x59fff1, css: "#59FFF1", side: 1, flip: false, hands: [[0.33, 0.77]] },
  { id: "nexa", name: "Nexa", role: "Build", stage: "build", color: 0xf06bff, css: "#F06BFF", side: 0, flip: false, hands: [[0.17, 0.82], [0.82, 0.82]] },
  { id: "sage", name: "Sage", role: "Launch", stage: "launch", color: 0xb896ff, css: "#B896FF", side: -1, flip: false, hands: [[0.86, 0.66]] },
  { id: "lumi", name: "Lumi", role: "Test", stage: "test", color: 0x66d8ff, css: "#66D8FF", side: 1, flip: false, hands: [[0.26, 0.84]] },
];

// Timeline (seconds). Each stage runs until the next one starts.
const T = {
  open: 0,
  brief: 2.5,
  research: 5.0,
  design: 8.0,
  build: 10.5,
  launch: 13.0,
  test: 15.0,
  result: 17.0,
  push: 18.7,
  fade: 19.45,
  end: 20.0,
};
const ORDER: StageKey[] = ["open", "brief", "research", "design", "build", "launch", "test", "result"];
const stageEnd = (k: StageKey) => {
  const i = ORDER.indexOf(k);
  return i < ORDER.length - 1 ? T[ORDER[i + 1]] : T.push;
};
const ENTER = 0.55; // hologram materialise
const WALK = 0.6; // pedestal -> screen

const CAPTIONS: { stage: StageKey; who: string; role: string; agent: AgentId | null; line: string }[] = [
  { stage: "open", who: "Exilence", role: "AI build team", agent: null, line: "Your client has a problem. Let's solve it." },
  { stage: "brief", who: "Client brief", role: "Support", agent: null, line: "500 support tickets a day. Most are repeats." },
  { stage: "research", who: "Aurora", role: "Research", agent: "aurora", line: "68% are the same 12 questions. I see the pattern." },
  { stage: "design", who: "Atom", role: "Architecture", agent: "atom", line: "AI handles answers. People handle edge cases." },
  { stage: "build", who: "Nexa", role: "Build", agent: "nexa", line: "Built the agent. Plugged it into the helpdesk." },
  { stage: "launch", who: "Sage", role: "Launch", agent: "sage", line: "Live on chat and email. Handoff to the team." },
  { stage: "test", who: "Lumi", role: "Test", agent: "lumi", line: "1,000 real tickets. Every one answered correctly." },
  { stage: "result", who: "Exilence", role: "Result", agent: null, line: "From first idea to production. That's Exilence." },
];

const STEPS: { key: StageKey; label: string; css: string }[] = [
  { key: "brief", label: "Brief", css: "#FF7A7A" },
  { key: "research", label: "Research", css: "#FFD984" },
  { key: "design", label: "Design", css: "#59FFF1" },
  { key: "build", label: "Build", css: "#F06BFF" },
  { key: "launch", label: "Launch", css: "#B896FF" },
  { key: "test", label: "Test", css: "#66D8FF" },
  { key: "result", label: "Result", css: "#3DDC97" },
];

const TYPE_SPEED = 42; // caption characters per second
const BG = 0x040912;
const GRID = 0x46abde;

// Product screen canvas (3:2).
const SW = 1200;
const SH = 800;

const TICKETS: [string, boolean][] = [
  ["Where is my order?", true],
  ["Reset my password", true],
  ["Invoice shows wrong VAT", false],
  ["Where is my order?", true],
  ["Refund status?", true],
  ["Bulk pricing for 400 seats", false],
  ["Where is my order?", true],
  ["Reset my password", true],
  ["Change delivery address", true],
  ["Refund status?", true],
];

const CODE = [
  'import { createAgent } from "@exilence/agents";',
  'import { helpdesk } from "./integrations";',
  "",
  "const support = createAgent({",
  '  model: "support-v2",',
  "  knowledge: helpdesk.articles,",
  "  tools: [orders.lookup, refunds.status],",
  "});",
  "",
  'support.on("ticket", async (ticket) => {',
  "  if (ticket.confidence < 0.8)",
  "    return handoff(ticket, team);",
  "  return support.reply(ticket);",
  "});",
];
const CODE_CHARS = CODE.reduce((n, l) => n + l.length + 1, 0);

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
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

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

// 0 before a stage, 0..1 through it, 1 after.
const progress = (k: StageKey, t: number, a = 0, b = 0) => seg(t, T[k] + a, stageEnd(k) - b);

// Agent art shader: hologram scan entrance, brightness, floor reflection mask.
const AGENT_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const AGENT_FRAG = /* glsl */ `
  uniform sampler2D map;
  uniform float reveal;   // 0 hidden .. 1 fully materialised
  uniform float bright;   // 0.4 dim .. 1 lit
  uniform float opacity;
  uniform float mirror;   // 1 for the floor reflection
  uniform float time;
  uniform vec3 tint;
  uniform float flipX;
  varying vec2 vUv;
  void main() {
    float cut = reveal * 1.16 - 0.08;
    float y = vUv.y;
    if (y > cut) discard;
    vec2 uv = vec2(mix(vUv.x, 1.0 - vUv.x, flipX), vUv.y);
    float edge = smoothstep(cut - 0.07, cut, y) * step(reveal, 0.999);
    float band = step(0.5, fract(time * 7.0 + y * 9.0)) * edge;
    uv.x += band * 0.012 * sin(time * 60.0 + y * 80.0);
    vec4 tex = texture2D(map, uv);
    float a = tex.a * opacity;
    if (mirror > 0.5) a *= 0.16 * smoothstep(0.42, 0.0, y);
    if (a < 0.03) discard;
    float scan = 1.0 - 0.18 * (1.0 - reveal) * step(0.5, fract(y * 140.0 + time * 3.0));
    vec3 col = tex.rgb * bright * scan + tint * edge * 1.8;
    gl_FragColor = vec4(col, a);
  }
`;

const INTRO_CSS = `
.ali-root{position:fixed;inset:0;z-index:9999;overflow:hidden;background:#040912;color:#fff;font-family:inherit}
.ali-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ali-vignette{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 44%,transparent 50%,rgba(0,0,0,.62) 100%)}
.ali-top{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:22px 30px;pointer-events:none}
.ali-brand{display:flex;align-items:center;gap:16px}
.ali-logo{height:26px;width:auto;display:block}
.ali-kicker{display:flex;align-items:center;gap:8px;padding:6px 11px;border-radius:999px;border:1px solid rgba(89,255,241,.22);background:rgba(89,255,241,.06);font-size:10.5px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:rgba(255,255,255,.66)}
.ali-kicker i{width:6px;height:6px;border-radius:50%;background:#59FFF1;box-shadow:0 0 10px #59FFF1;animation:ali-pulse 1.1s ease-in-out infinite}
.ali-skip{pointer-events:auto;display:flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(10,16,22,.6);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:rgba(255,255,255,.86);font-size:13px;font-weight:500;cursor:pointer;transition:background .2s,border-color .2s,color .2s}
.ali-skip:hover{background:rgba(89,255,241,.12);border-color:rgba(89,255,241,.5);color:#fff}
.ali-skip:focus-visible{outline:2px solid #59FFF1;outline-offset:3px}
.ali-steps{position:absolute;left:30px;top:50%;transform:translateY(-50%);margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:15px;pointer-events:none}
.ali-step{display:grid;grid-template-columns:22px 40px auto;align-items:center;gap:10px;color:rgba(255,255,255,.32);transition:color .35s}
.ali-step .ali-n{font-size:10px;font-weight:600;letter-spacing:.08em;font-variant-numeric:tabular-nums}
.ali-step i{position:relative;display:block;height:3px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}
.ali-step b{position:absolute;inset:0;transform-origin:left center;transform:scaleX(0);background:var(--c);box-shadow:0 0 8px var(--c)}
.ali-step .ali-l{font-size:11.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase}
.ali-step.is-done{color:rgba(255,255,255,.62)}
.ali-step.is-active{color:#fff}
.ali-step.is-active .ali-l{text-shadow:0 0 14px var(--c)}
.ali-caption{--c:#59FFF1;position:absolute;left:50%;bottom:28px;transform:translateX(-50%);width:min(640px,calc(100% - 32px));display:flex;align-items:center;gap:14px;padding:11px 20px 11px 11px;border-radius:20px;border:1px solid rgba(255,255,255,.09);background:rgba(6,11,18,.74);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 24px 70px rgba(0,0,0,.5);pointer-events:none}
.ali-avatar{position:relative;flex:none;width:48px;height:48px;border-radius:50%;overflow:hidden;border:2px solid var(--c);box-shadow:0 0 20px color-mix(in srgb,var(--c) 55%,transparent);background:#0b1218;transition:border-color .3s}
.ali-avatar img{position:absolute;left:50%;top:0;width:230%;height:auto;transform:translate(-50%,-2%)}
.ali-avatar img.is-mark{width:70%;top:50%;transform:translate(-50%,-50%)}
.ali-text{min-width:0;flex:1}
.ali-who{display:flex;align-items:baseline;gap:8px;margin-bottom:3px}
.ali-who b{font-size:13px;font-weight:700;color:var(--c)}
.ali-who span{font-size:10.5px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.45)}
.ali-line{font-size:16px;line-height:1.4;color:#EAF6F7;min-height:1.4em}
.ali-caret{display:inline-block;width:2px;height:1.05em;margin-left:2px;vertical-align:-3px;background:var(--c);animation:ali-blink .8s steps(1) infinite}
@keyframes ali-pulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes ali-blink{0%,100%{opacity:1}50%{opacity:0}}
@media (max-width:767px){
  .ali-top{padding:16px}
  .ali-logo{height:20px}
  .ali-kicker{display:none}
  .ali-skip{padding:8px 13px;font-size:12px}
  .ali-steps{left:14px;right:14px;top:62px;transform:none;flex-direction:row;gap:5px}
  .ali-step{flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:6px}
  .ali-step .ali-n{display:none}
  .ali-step i{width:100%}
  .ali-step .ali-l{font-size:8px;letter-spacing:.06em}
  .ali-caption{bottom:16px;gap:11px;padding:10px 14px 10px 10px;border-radius:16px}
  .ali-avatar{width:42px;height:42px}
  .ali-line{font-size:14px}
}
`;

type Props = { onComplete?: () => void; onReady?: () => void };

export default function AssemblyLineIntro({ onComplete, onReady }: Props) {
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
    const mono = (px: number) => `500 ${px}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

    const disposables: { dispose: () => void }[] = [];
    const keep = <V extends { dispose: () => void }>(x: V) => {
      disposables.push(x);
      return x;
    };
    const glow = (hex: number, k = 2) => new THREE.Color(hex).multiplyScalar(k);

    // ---------- renderer / scene ----------
    const dpr = Math.min(window.devicePixelRatio || 1, low ? 1.5 : 2);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: debug });
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.FogExp2(BG, 0.05);
    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.05, 160);

    let composer: EffectComposer | null = null;
    let bloom: UnrealBloomPass | null = null;
    if (!low) {
      composer = new EffectComposer(renderer);
      composer.setPixelRatio(dpr);
      composer.setSize(window.innerWidth, window.innerHeight);
      composer.addPass(new RenderPass(scene, camera));
      bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.8, 0.4, 0.92);
      composer.addPass(bloom);
      composer.addPass(new OutputPass());
    }

    scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x0a1220, 0.9));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.75);
    keyLight.position.set(3, 6, 8);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x59fff1, 2.4);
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
    const radialTex = (rgb: string, inner = 0.6) =>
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
    const whiteGlow = radialTex("255,255,255", 1);
    const blackPool = radialTex("0,0,0", 0.95);

    // ---------- layout ----------
    const W = 4.8;
    const H = 3.2;
    let portrait = window.innerWidth / window.innerHeight < 0.9;
    const S = new THREE.Vector3(0, 1.55, -0.4); // screen centre
    const layout = () => {
      const floor = portrait ? -2.35 : -1.45;
      const charH = portrait ? 1.9 : 1.7;
      // pedestals: an arc in front of the screen
      const pads = (portrait ? [-1.9, -0.95, 0, 0.95, 1.9] : [-3.3, -1.65, 0, 1.65, 3.3]).map(
        (x, i) => new THREE.Vector3(x, floor, (portrait ? 0.7 + (i % 2) * 0.35 : 0.55) - Math.abs(x) * 0.08)
      );
      // where each agent works at the screen
      const work = AGENTS.map((a) => {
        if (portrait) return new THREE.Vector3(a.side === 0 ? 0 : a.side * 1.15, floor, 1.85);
        if (a.side === 0) return new THREE.Vector3(0, floor, S.z + 1.95);
        // the first agent on each side works out by the screen's edge, the second steps forward of the line-up
        const second = a.stage === "launch" || a.stage === "test";
        return second
          ? new THREE.Vector3(a.side * 1.0, floor, S.z + 1.8)
          : new THREE.Vector3(a.side * (W / 2 + 0.55), floor, S.z + 1.3);
      });
      const tan = Math.tan(THREE.MathUtils.degToRad(20));
      const aspect = window.innerWidth / window.innerHeight;
      const needX = portrait ? W / 2 + 0.15 : 5.4;
      const needY = portrait ? 4.0 : 3.0;
      const dist = Math.max(needX / (tan * aspect), needY / tan);
      const lookY = portrait ? 0.35 : 0.5;
      return { floor, charH, pads, work, dist, lookY };
    };
    let L = layout();

    // ---------- environment ----------
    const grid = new THREE.GridHelper(80, 160, glow(GRID, 0.9), glow(0x1e7ba6, 0.55));
    const gridMat = grid.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0;
    gridMat.depthWrite = false;
    keep(grid.geometry);
    keep(gridMat);
    scene.add(grid);

    const poolMat = additive({ map: radialTex("70,171,222", 0.55), opacity: 0 });
    const pool = new THREE.Mesh(keep(new THREE.PlaneGeometry(16, 10)), poolMat);
    pool.rotation.x = -Math.PI / 2;
    scene.add(pool);

    // cyan pulse rings expanding over the floor when the stage powers up
    const pulseGeo = keep(new THREE.RingGeometry(0.96, 1, 128));
    const pulses = [0, 1].map(() => {
      const m = additive({ color: glow(0x59fff1, 1.6), opacity: 0, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(pulseGeo, m);
      ring.rotation.x = -Math.PI / 2;
      scene.add(ring);
      return { ring, m };
    });

    const backGlow = new THREE.Mesh(keep(new THREE.PlaneGeometry(26, 15)), additive({ map: radialTex("70,171,222", 0.5), opacity: 0.1, fog: false }));
    backGlow.position.set(0, S.y + 0.2, -6);
    scene.add(backGlow);

    const r1 = rand(7);
    const starCount = low ? 450 : 800;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const th = r1() * Math.PI * 2;
      const ph = Math.acos(1 - r1() * 1.05);
      const rad = 30 + r1() * 25;
      starPos.set([Math.sin(ph) * Math.cos(th) * rad, Math.cos(ph) * rad - 4, Math.sin(ph) * Math.sin(th) * rad - 12], i * 3);
    }
    const starGeo = keep(new THREE.BufferGeometry());
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = keep(new THREE.PointsMaterial({ color: 0xdcefff, size: 0.09 * 1.4, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const dustCount = low ? 140 : 280;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) dustPos.set([(r1() - 0.5) * 14, r1() * 6 - 2.5, (r1() - 0.5) * 9 - 0.5], i * 3);
    const dustGeo = keep(new THREE.BufferGeometry());
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = keep(new THREE.PointsMaterial({ color: glow(0x59fff1, 1.1), size: 0.032, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // ---------- product screen ----------
    const screenGroup = new THREE.Group();
    scene.add(screenGroup);
    const bezelMat = keep(new THREE.MeshStandardMaterial({ color: 0x0b1420, roughness: 0.35, metalness: 0.7, transparent: true, opacity: 0 }));
    const bezel = new THREE.Mesh(keep(new RoundedBoxGeometry(W + 0.18, H + 0.18, 0.12, 4, 0.1)), bezelMat);
    screenGroup.add(bezel);
    const edgeMat = additive({ map: radialTex("255,255,255", 0.85), color: new THREE.Color(0.55, 0.8, 1), opacity: 0 });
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
    screen.position.z = 0.07;
    screenGroup.add(screen);

    // the chat widget that pops out of the screen in 3D at launch
    const popCanvas = document.createElement("canvas");
    popCanvas.width = 420;
    popCanvas.height = 520;
    const pg = popCanvas.getContext("2d");
    const popTex = keep(new THREE.CanvasTexture(popCanvas));
    popTex.colorSpace = THREE.SRGBColorSpace;
    const popMat = keep(new THREE.MeshBasicMaterial({ map: popTex, transparent: true, opacity: 0, depthWrite: false }));
    const pop = new THREE.Mesh(keep(new THREE.PlaneGeometry(1.26, 1.56)), popMat);
    screenGroup.add(pop);

    const screenPoint = (cx: number, cy: number, out: THREE.Vector3) =>
      out.set(S.x + (cx / SW - 0.5) * W, S.y + (0.5 - cy / SH) * H, S.z + 0.09);

    // the Exilence logo, drawn on the screen at the start
    const logoImg = new Image();
    logoImg.src = "/logo.png";

    // ---------- agents ----------
    const planeGeo = keep(new THREE.PlaneGeometry(1, 1));
    planeGeo.translate(0, 0.5, 0); // origin at the bottom edge
    const padRingGeo = keep(new THREE.RingGeometry(0.5, 0.58, 80));
    const padOuterGeo = keep(new THREE.RingGeometry(0.7, 0.715, 80));
    const padDiscGeo = keep(new THREE.CircleGeometry(0.85, 48));
    const enterRingGeo = keep(new THREE.TorusGeometry(0.5, 0.018, 8, 96));
    const beamGeo = keep(new THREE.CylinderGeometry(0.014, 0.014, 1, 8, 1, true));
    const up = new THREE.Vector3(0, 1, 0);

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

    type Beam = { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; packets: THREE.Sprite[]; packetMat: THREE.SpriteMaterial; spark: THREE.Sprite; sparkMat: THREE.SpriteMaterial };
    type Rig = {
      body: THREE.Mesh;
      bodyU: { [k: string]: THREE.IUniform };
      mirror: THREE.Mesh;
      mirrorU: { [k: string]: THREE.IUniform };
      shadow: THREE.Mesh;
      shadowMat: THREE.MeshBasicMaterial;
      label: THREE.Sprite;
      labelMat: THREE.SpriteMaterial;
      pad: THREE.Group;
      padMat: THREE.MeshBasicMaterial;
      padOuterMat: THREE.MeshBasicMaterial;
      padGlowMat: THREE.MeshBasicMaterial;
      enterRing: THREE.Mesh;
      enterMat: THREE.MeshBasicMaterial;
      beams: Beam[];
    };

    const makeUniforms = (a: Agent, mirror: number) => ({
      map: { value: null as THREE.Texture | null },
      reveal: { value: 0 },
      bright: { value: 0.5 },
      opacity: { value: 1 },
      mirror: { value: mirror },
      time: { value: 0 },
      tint: { value: new THREE.Color(a.color).multiplyScalar(1.2) },
    });

    const rigs: Rig[] = AGENTS.map((a) => {
      const bodyU = makeUniforms(a, 0);
      const bodyMat = keep(new THREE.ShaderMaterial({ uniforms: bodyU, vertexShader: AGENT_VERT, fragmentShader: AGENT_FRAG, transparent: true }));
      const body = new THREE.Mesh(planeGeo, bodyMat);
      body.visible = false;
      scene.add(body);
      const mirrorU = makeUniforms(a, 1);
      const mirrorMat = keep(new THREE.ShaderMaterial({ uniforms: mirrorU, vertexShader: AGENT_VERT, fragmentShader: AGENT_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      const mirror = new THREE.Mesh(planeGeo, mirrorMat);
      mirror.visible = false;
      scene.add(mirror);
      new THREE.TextureLoader().load(artUrl(a.id), (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        keep(tex);
        bodyU.map.value = tex;
        mirrorU.map.value = tex;
        body.visible = true;
        mirror.visible = true;
      });

      const shadowMat = keep(new THREE.MeshBasicMaterial({ map: blackPool, transparent: true, depthWrite: false, opacity: 0 }));
      const shadow = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 0.5)), shadowMat);
      shadow.rotation.x = -Math.PI / 2;
      scene.add(shadow);

      const labelMat = keep(new THREE.SpriteMaterial({ map: labelTex(a), transparent: true, depthWrite: false, opacity: 0 }));
      const label = new THREE.Sprite(labelMat);
      label.scale.set(1.15, 0.315, 1);
      scene.add(label);

      const pad = new THREE.Group();
      const padMat = additive({ color: glow(a.color, 2.2), opacity: 0, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(padRingGeo, padMat);
      ring.rotation.x = -Math.PI / 2;
      pad.add(ring);
      const padOuterMat = additive({ color: glow(a.color, 1.4), opacity: 0, side: THREE.DoubleSide });
      const outer = new THREE.Mesh(padOuterGeo, padOuterMat);
      outer.rotation.x = -Math.PI / 2;
      pad.add(outer);
      const padGlowMat = additive({ map: radialTex("255,255,255", 0.9), color: glow(a.color, 1.2), opacity: 0 });
      const disc = new THREE.Mesh(padDiscGeo, padGlowMat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = -0.002;
      pad.add(disc);
      scene.add(pad);

      const enterMat = additive({ color: glow(a.color, 2.4), opacity: 0 });
      const enterRing = new THREE.Mesh(enterRingGeo, enterMat);
      enterRing.rotation.x = -Math.PI / 2;
      scene.add(enterRing);

      const beams: Beam[] = a.hands.map(() => {
        const mat = additive({ color: glow(a.color, 2.4), opacity: 0 });
        const mesh = new THREE.Mesh(beamGeo, mat);
        scene.add(mesh);
        const packetMat = keep(new THREE.SpriteMaterial({ map: whiteGlow, color: glow(a.color, 2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
        const packets = [0, 1, 2, 3, 4].map(() => {
          const p = new THREE.Sprite(packetMat);
          p.scale.setScalar(0.13);
          scene.add(p);
          return p;
        });
        const sparkMat = keep(new THREE.SpriteMaterial({ map: whiteGlow, color: glow(a.color, 2.2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
        const spark = new THREE.Sprite(sparkMat);
        scene.add(spark);
        return { mesh, mat, packets, packetMat, spark, sparkMat };
      });

      return { body, bodyU, mirror, mirrorU, shadow, shadowMat, label, labelMat, pad, padMat, padOuterMat, padGlowMat, enterRing, enterMat, beams };
    });

    // ---------- screen drawing ----------
    const agentOf = (k: StageKey) => AGENTS.find((a) => a.stage === k) ?? null;

    const ticketRow = (g: CanvasRenderingContext2D, x: number, y: number, w: number, text: string, repeat: boolean, hl: number, id: number) => {
      g.fillStyle = hl > 0 ? `rgba(255,217,132,${0.06 + 0.12 * hl})` : "rgba(255,255,255,0.04)";
      rr(g, x, y, w, 40, 10);
      g.fill();
      if (hl > 0) {
        g.strokeStyle = `rgba(255,217,132,${0.7 * hl})`;
        g.lineWidth = 1.5;
        g.stroke();
      }
      g.font = mono(13);
      g.fillStyle = "rgba(255,255,255,0.35)";
      g.fillText(`#${4830 - id}`, x + 14, y + 25);
      g.font = font(500, 16);
      g.fillStyle = "rgba(255,255,255,0.85)";
      g.fillText(text, x + 76, y + 26);
      if (repeat && hl > 0.3) {
        g.font = font(700, 11);
        g.fillStyle = "#FFD984";
        g.textAlign = "right";
        g.fillText("REPEAT", x + w - 14, y + 25);
        g.textAlign = "left";
      }
    };

    const drawBrief = (g: CanvasRenderingContext2D, t: number) => {
      const p = progress("brief", t);
      const rp = progress("research", t, 0.2, 0.3);
      const slide = easeOut(seg(p, 0, 0.25));
      // brief card
      const bx = mix(-560, 60, slide);
      g.fillStyle = "#101C2B";
      rr(g, bx, 96, 500, 120, 16);
      g.fill();
      g.strokeStyle = "rgba(255,122,122,0.55)";
      g.lineWidth = 2;
      g.stroke();
      g.font = font(700, 12);
      g.fillStyle = "#FF7A7A";
      g.fillText("CLIENT BRIEF", bx + 24, 128);
      g.font = font(700, 24);
      g.fillStyle = "#FFFFFF";
      g.fillText("500 support tickets a day.", bx + 24, 166);
      g.font = font(500, 18);
      g.fillStyle = "rgba(255,255,255,0.6)";
      g.fillText("Most are repeats. The team is drowning.", bx + 24, 196);
      // counter
      const n = Math.round(500 * easeInOut(seg(p, 0.15, 0.9)));
      g.textAlign = "right";
      g.font = font(800, 64);
      g.fillStyle = rp > 0 ? "#FF7A7A" : n >= 500 ? "#FF5A5A" : "#FF7A7A";
      g.globalAlpha = slide;
      g.fillText(String(n), SW - 60, 170);
      g.font = font(600, 14);
      g.fillStyle = "rgba(255,255,255,0.5)";
      g.fillText("OPEN TICKETS TODAY", SW - 60, 200);
      g.globalAlpha = 1;
      g.textAlign = "left";
      // ticket pile (left column) - flies in, then Aurora sorts it
      const colX = 60;
      const colW = rp > 0 ? mix(1080, 560, easeInOut(seg(rp, 0.45, 0.75))) : 1080;
      TICKETS.forEach(([text, repeat], i) => {
        const at = 0.1 + i * 0.075;
        const q = seg(p, at, at + 0.12);
        if (q <= 0) return;
        // sorted order once Aurora has scanned: repeats float to the top
        const sortedIndex = repeat ? TICKETS.slice(0, i).filter((x) => x[1]).length : 8 + TICKETS.slice(0, i).filter((x) => !x[1]).length;
        const sortK = easeInOut(seg(rp, 0.45, 0.75));
        const row = mix(i, sortedIndex, sortK);
        const fly = 1 - easeOut(q);
        const y = 240 + row * 48 - fly * 160;
        const x = colX + fly * (i % 2 ? 300 : -300);
        const scanX = mix(-100, SW + 100, seg(rp, 0, 0.45));
        const hl = repeat ? clamp01((scanX - x) / 120) : 0;
        g.save();
        g.globalAlpha = q;
        g.translate(x + colW / 2, y + 20);
        g.rotate(fly * (i % 2 ? 0.25 : -0.25));
        g.translate(-(x + colW / 2), -(y + 20));
        ticketRow(g, x, y, colW, text, repeat, hl, i);
        g.restore();
      });
      // Aurora's golden scan beam
      if (rp > 0 && rp < 0.5) {
        const scanX = mix(-100, SW + 100, seg(rp, 0, 0.45));
        const grd = g.createLinearGradient(scanX - 120, 0, scanX, 0);
        grd.addColorStop(0, "rgba(255,217,132,0)");
        grd.addColorStop(1, "rgba(255,217,132,0.35)");
        g.fillStyle = grd;
        g.fillRect(scanX - 120, 230, 120, 500);
        g.fillStyle = "#FFD984";
        g.fillRect(scanX - 2, 230, 3, 500);
      }
      // findings panel slides in from the right
      const fp = easeOut(seg(rp, 0.6, 0.9));
      if (fp > 0) {
        const fx = mix(SW + 40, 660, fp);
        g.fillStyle = "#0F1B2A";
        rr(g, fx, 240, 480, 470, 18);
        g.fill();
        g.save();
        g.shadowColor = "#FFD984";
        g.shadowBlur = 22;
        g.strokeStyle = "#FFD984";
        g.lineWidth = 2;
        rr(g, fx, 240, 480, 470, 18);
        g.stroke();
        g.restore();
        g.font = font(700, 13);
        g.fillStyle = "#FFD984";
        g.fillText("FINDINGS · AURORA", fx + 28, 280);
        // donut
        const cx = fx + 120;
        const cy = 420;
        const dp = easeInOut(seg(rp, 0.7, 1));
        g.lineWidth = 30;
        g.strokeStyle = "rgba(255,255,255,0.08)";
        g.beginPath();
        g.arc(cx, cy, 80, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = "#FFD984";
        g.beginPath();
        g.arc(cx, cy, 80, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.68 * dp);
        g.stroke();
        g.textAlign = "center";
        g.font = font(800, 40);
        g.fillStyle = "#FFFFFF";
        g.fillText(`${Math.round(68 * dp)}%`, cx, cy + 10);
        g.font = font(600, 13);
        g.fillStyle = "rgba(255,255,255,0.5)";
        g.fillText("REPEATS", cx, cy + 34);
        g.textAlign = "left";
        const top: [string, number][] = [
          ["Where is my order?", 31],
          ["Reset my password", 18],
          ["Refund status", 11],
        ];
        top.forEach(([q, v], i) => {
          const lq = easeOut(seg(rp, 0.78 + i * 0.06, 0.9 + i * 0.06));
          g.globalAlpha = lq;
          const ly = 350 + i * 56;
          g.font = font(700, 15);
          g.fillStyle = "#FFD984";
          g.fillText(`${i + 1}`, fx + 240, ly);
          g.font = font(500, 15);
          g.fillStyle = "rgba(255,255,255,0.85)";
          g.fillText(q, fx + 262, ly);
          g.fillStyle = "rgba(255,255,255,0.08)";
          rr(g, fx + 262, ly + 12, 180, 8, 4);
          g.fill();
          g.fillStyle = "#FFD984";
          rr(g, fx + 262, ly + 12, 180 * (v / 31) * lq, 8, 4);
          g.fill();
          g.globalAlpha = 1;
        });
        g.font = font(500, 14);
        g.fillStyle = "rgba(255,255,255,0.55)";
        g.fillText("12 questions make up most of the volume.", fx + 28, 660);
      }
    };

    const cornerChips = (g: CanvasRenderingContext2D, t: number) => {
      // finished stages shrink into chips along the top of the screen
      const chips: [StageKey, string][] = [
        ["research", "68% repeats"],
        ["design", "Flow designed"],
        ["build", "Agent built"],
        ["launch", "Live"],
      ];
      let x = 60;
      chips.forEach(([k, text]) => {
        const a = agentOf(k);
        if (!a) return;
        const q = easeOut(seg(t, stageEnd(k) - 0.1, stageEnd(k) + 0.35));
        if (q <= 0) return;
        g.globalAlpha = q;
        g.font = font(600, 13);
        const w = g.measureText(text).width + 46;
        g.fillStyle = "rgba(255,255,255,0.05)";
        rr(g, x, 92, w, 32, 16);
        g.fill();
        g.strokeStyle = a.css;
        g.lineWidth = 1.5;
        g.stroke();
        g.fillStyle = a.css;
        g.beginPath();
        g.arc(x + 18, 108, 5, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "rgba(255,255,255,0.85)";
        g.fillText(text, x + 30, 113);
        g.globalAlpha = 1;
        x += w + 10;
      });
    };

    const drawDesign = (g: CanvasRenderingContext2D, t: number) => {
      const p = progress("design", t, 0.45, 0.2);
      // blueprint grid
      g.fillStyle = "rgba(89,255,241,0.08)";
      for (let gx = 60; gx < SW - 40; gx += 30) for (let gy = 150; gy < SH - 40; gy += 30) g.fillRect(gx, gy, 2, 2);
      const nodes: [string, number, number, number, boolean][] = [
        ["Ticket", 140, 330, 0, false],
        ["AI agent", 520, 330, 0.22, true],
        ["Answered", 900, 330, 0.44, false],
        ["Your team", 520, 560, 0.7, false],
      ];
      const nw = 190;
      const nh = 76;
      const link = (x1: number, y1: number, x2: number, y2: number, q: number, dashed: boolean) => {
        if (q <= 0) return;
        g.save();
        g.strokeStyle = dashed ? "rgba(89,255,241,0.6)" : "#59FFF1";
        g.lineWidth = 3;
        if (dashed) g.setLineDash([9, 7]);
        const ex = x1 + (x2 - x1) * q;
        const ey = y1 + (y2 - y1) * q;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(ex, ey);
        g.stroke();
        g.setLineDash([]);
        // traveling pulse
        const k = (t * 1.3) % 1;
        if (q >= 1) {
          g.fillStyle = "#E8FFFE";
          g.shadowColor = "#59FFF1";
          g.shadowBlur = 16;
          g.beginPath();
          g.arc(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, 5, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
      };
      link(140 + nw, 368, 520, 368, seg(p, 0.12, 0.25), false);
      link(520 + nw, 368, 900, 368, seg(p, 0.34, 0.47), false);
      link(615, 406, 615, 560, seg(p, 0.6, 0.72), true);
      nodes.forEach(([name, nx, ny, at, ai], i) => {
        const raw = seg(p, at, at + 0.16);
        if (raw <= 0) return;
        const q = backOut(raw);
        g.save();
        g.translate(nx + nw / 2, ny + nh / 2);
        g.scale(q, q);
        g.translate(-(nx + nw / 2), -(ny + nh / 2));
        g.fillStyle = ai ? "rgba(89,255,241,0.16)" : "rgba(15,27,42,0.95)";
        rr(g, nx, ny, nw, nh, 14);
        g.fill();
        g.strokeStyle = ai ? "#59FFF1" : "rgba(89,255,241,0.65)";
        g.lineWidth = 2.5;
        if (i === 3) g.setLineDash([7, 6]);
        g.stroke();
        g.setLineDash([]);
        g.textAlign = "center";
        g.font = font(700, 22);
        g.fillStyle = ai ? "#59FFF1" : "#E6FBFA";
        g.fillText(name, nx + nw / 2, ny + 46);
        g.textAlign = "left";
        g.restore();
      });
      const note = easeOut(seg(p, 0.8, 0.95));
      if (note > 0) {
        g.globalAlpha = note;
        g.font = font(500, 16);
        g.fillStyle = "rgba(255,255,255,0.55)";
        g.fillText("Edge cases → a person", 740, 605);
        g.globalAlpha = 1;
      }
    };

    const drawChat = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, q: number, t: number) => {
      // q: 0..1 how much of the widget has assembled
      const part = (i: number) => backOut(seg(q, i * 0.16, i * 0.16 + 0.22));
      g.save();
      const p0 = part(0);
      if (p0 > 0) {
        g.globalAlpha = clamp01(p0);
        g.fillStyle = "#0F1B2A";
        rr(g, x, y, w, h, 20);
        g.fill();
        g.strokeStyle = "rgba(240,107,255,0.55)";
        g.lineWidth = 2;
        g.stroke();
        g.fillStyle = "rgba(240,107,255,0.14)";
        rr(g, x, y, w, 64, 20);
        g.fill();
        g.fillStyle = "#3DDC97";
        g.beginPath();
        g.arc(x + 28, y + 32, 6, 0, Math.PI * 2);
        g.fill();
        g.font = font(700, 17);
        g.fillStyle = "#FFFFFF";
        g.fillText("Support assistant", x + 44, y + 38);
      }
      const bubble = (i: number, text: string, mine: boolean, by: number) => {
        const q2 = part(i);
        if (q2 <= 0) return;
        g.globalAlpha = clamp01(q2);
        g.font = font(500, 15);
        const bw = g.measureText(text).width + 30;
        const bx = mine ? x + w - bw - 18 : x + 18;
        g.fillStyle = mine ? "rgba(255,255,255,0.1)" : "rgba(240,107,255,0.25)";
        rr(g, bx, by + (1 - Math.min(1, q2)) * 12, bw, 40, 14);
        g.fill();
        g.fillStyle = "#FFFFFF";
        g.fillText(text, bx + 15, by + 26 + (1 - Math.min(1, q2)) * 12);
      };
      bubble(1, "Where is my order?", true, y + 88);
      bubble(2, "It ships today, here is the link.", false, y + 142);
      bubble(3, "Thanks, that was fast!", true, y + 196);
      const p4 = part(4);
      if (p4 > 0) {
        g.globalAlpha = clamp01(p4);
        g.fillStyle = "rgba(255,255,255,0.06)";
        rr(g, x + 18, y + h - 96, w - 36, 44, 22);
        g.fill();
        g.font = font(500, 14);
        g.fillStyle = "rgba(255,255,255,0.4)";
        g.fillText("Type a message…", x + 38, y + h - 68);
        if (Math.floor(t * 3) % 2 === 0 && q < 1) g.fillRect(x + 150, y + h - 84, 2, 20);
      }
      const p5 = part(5);
      if (p5 > 0) {
        g.globalAlpha = clamp01(p5);
        g.textAlign = "center";
        g.font = font(600, 12);
        g.fillStyle = "rgba(255,255,255,0.45)";
        g.fillText("Powered by Exilence", x + w / 2, y + h - 22);
        g.textAlign = "left";
      }
      g.restore();
    };

    const tokenColor = (tok: string) => {
      if (/^["'].*/.test(tok)) return "#9FE6A0";
      if (/^(const|async|return|if|import|from)$/.test(tok)) return "#F06BFF";
      if (/^[0-9.]+$/.test(tok)) return "#FFD984";
      if (/^[A-Za-z_@]+$/.test(tok)) return "#D9E6EE";
      return "rgba(255,255,255,0.5)";
    };

    const drawBuild = (g: CanvasRenderingContext2D, t: number) => {
      const p = progress("build", t, 0.45, 0.15);
      // code panel
      g.fillStyle = "#0B1522";
      rr(g, 60, 150, 640, 600, 18);
      g.fill();
      g.strokeStyle = "rgba(240,107,255,0.45)";
      g.lineWidth = 2;
      g.stroke();
      g.font = font(700, 12);
      g.fillStyle = "#F06BFF";
      g.fillText("support-agent.ts", 84, 184);
      let budget = Math.floor(CODE_CHARS * clamp01(p / 0.85));
      let cx = 0;
      let cy = 0;
      let curLine = -1;
      CODE.forEach((line, i) => {
        const ly = 230 + i * 34;
        g.font = mono(15);
        g.fillStyle = "rgba(255,255,255,0.2)";
        g.textAlign = "right";
        g.fillText(String(i + 1), 112, ly);
        g.textAlign = "left";
        if (budget <= 0) return;
        let lx = 128;
        const toks = line.match(/"[^"]*"|[A-Za-z_@]+|[0-9.]+|\s+|./g) || [];
        for (const tok of toks) {
          if (budget <= 0) break;
          const part = tok.slice(0, budget);
          budget -= part.length;
          g.fillStyle = tokenColor(tok);
          g.fillText(part, lx, ly);
          lx += g.measureText(part).width;
        }
        budget -= 1;
        cx = lx;
        cy = ly;
        curLine = i;
      });
      if (p > 0 && p < 0.86) {
        g.fillStyle = "rgba(240,107,255,0.1)";
        g.fillRect(64, cy - 22, 632, 30);
        if (Math.floor(t * 4) % 2 === 0) {
          g.fillStyle = "#F06BFF";
          g.fillRect(cx + 2, cy - 16, 2, 20);
        }
      }
      void curLine;
      // chat widget builds on the right, driven by the code
      drawChat(g, 740, 150, 400, 600, seg(p, 0.15, 1), t);
    };

    const drawLaunch = (g: CanvasRenderingContext2D, t: number) => {
      const p = progress("launch", t, 0.45, 0.1);
      g.font = font(700, 13);
      g.fillStyle = "#B896FF";
      g.fillText("DEPLOYMENT", 60, 186);
      g.font = font(700, 30);
      g.fillStyle = "#FFFFFF";
      g.fillText("Support assistant v1.0", 60, 226);
      const cards = ["Chat", "Email", "Handoff"];
      cards.forEach((name, i) => {
        const f = seg(p, 0.08 + i * 0.2, 0.28 + i * 0.2);
        const flip = Math.cos(f * Math.PI); // 1 -> -1
        const showBack = f > 0.5;
        const cw = 320;
        const ch = 260;
        const x = 60 + i * (cw + 30);
        const y = 270;
        g.save();
        g.translate(x + cw / 2, y + ch / 2);
        g.scale(Math.max(0.02, Math.abs(flip)), 1);
        g.translate(-(x + cw / 2), -(y + ch / 2));
        g.fillStyle = showBack ? "rgba(61,220,151,0.12)" : "#0F1B2A";
        rr(g, x, y, cw, ch, 18);
        g.fill();
        g.strokeStyle = showBack ? "#3DDC97" : "rgba(184,150,255,0.5)";
        g.lineWidth = 2;
        g.stroke();
        g.textAlign = "center";
        g.font = font(700, 26);
        g.fillStyle = "#FFFFFF";
        g.fillText(name, x + cw / 2, y + 70);
        if (showBack) {
          const snap = backOut(seg(p, 0.2 + i * 0.2, 0.32 + i * 0.2));
          g.save();
          g.translate(x + cw / 2, y + 150);
          g.scale(snap, snap);
          g.fillStyle = "#3DDC97";
          g.beginPath();
          g.arc(0, 0, 42, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = "#04140C";
          g.lineWidth = 8;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(-18, 0);
          g.lineTo(-4, 14);
          g.lineTo(20, -14);
          g.stroke();
          g.restore();
          g.font = font(700, 14);
          g.fillStyle = "#3DDC97";
          g.fillText("LIVE", x + cw / 2, y + 228);
        } else {
          g.font = font(600, 14);
          g.fillStyle = "rgba(255,255,255,0.4)";
          g.fillText("DEPLOYING…", x + cw / 2, y + 160);
        }
        g.textAlign = "left";
        g.restore();
      });
      const live = seg(p, 0.7, 0.8);
      if (live > 0) {
        const pulse = 0.6 + 0.4 * Math.sin(t * 6);
        g.globalAlpha = live;
        g.save();
        g.shadowColor = "#3DDC97";
        g.shadowBlur = 24 * pulse;
        g.fillStyle = "#3DDC97";
        rr(g, SW - 170, 168, 110, 42, 21);
        g.fill();
        g.restore();
        g.font = font(800, 18);
        g.fillStyle = "#04140C";
        g.fillText("● LIVE", SW - 150, 196);
        g.globalAlpha = 1;
      }
      g.font = font(500, 16);
      g.fillStyle = "rgba(255,255,255,0.5)";
      g.fillText("Edge cases go straight to your team.", 60, 600);
    };

    const drawTest = (g: CanvasRenderingContext2D, t: number) => {
      const p = progress("test", t, 0.45, 0.1);
      // the launched dashboard stays underneath, Lumi's scanline checks every element
      drawLaunch(g, Math.max(t, stageEnd("launch")));
      const scanY = mix(140, 640, easeInOut(seg(p, 0, 0.6)));
      const targets: [number, number][] = [
        [370, 200],
        [220, 420],
        [570, 420],
        [920, 420],
        [370, 600],
      ];
      targets.forEach(([x, y]) => {
        if (scanY < y) return;
        const q = backOut(clamp01((scanY - y) / 60));
        g.save();
        g.translate(x + 150, y - 30);
        g.scale(q, q);
        g.fillStyle = "#3DDC97";
        g.beginPath();
        g.arc(0, 0, 14, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "#04140C";
        g.lineWidth = 3.5;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(-6, 0);
        g.lineTo(-1, 5);
        g.lineTo(7, -5);
        g.stroke();
        g.restore();
      });
      if (p < 0.62) {
        const grd = g.createLinearGradient(0, scanY - 90, 0, scanY);
        grd.addColorStop(0, "rgba(102,216,255,0)");
        grd.addColorStop(1, "rgba(102,216,255,0.3)");
        g.fillStyle = grd;
        g.fillRect(40, scanY - 90, SW - 80, 90);
        g.fillStyle = "#66D8FF";
        g.fillRect(40, scanY - 2, SW - 80, 3);
      }
      // counter + progress bar
      g.fillStyle = "rgba(4,9,18,0.85)";
      rr(g, 60, 650, SW - 120, 110, 18);
      g.fill();
      const n = Math.round(1000 * easeInOut(seg(p, 0.05, 0.85)));
      g.font = font(800, 40);
      g.fillStyle = "#FFFFFF";
      g.fillText(`${n.toLocaleString("en-US")} / 1,000`, 90, 712);
      g.font = font(600, 14);
      g.fillStyle = "rgba(255,255,255,0.5)";
      g.fillText("TICKETS TESTED", 90, 740);
      const bp = easeInOut(seg(p, 0.05, 0.85));
      g.fillStyle = "rgba(255,255,255,0.08)";
      rr(g, 470, 690, 640, 16, 8);
      g.fill();
      const c1 = new THREE.Color(0x66d8ff).lerp(new THREE.Color(0x3ddc97), bp);
      g.fillStyle = `#${c1.getHexString()}`;
      if (bp > 0) {
        rr(g, 470, 690, Math.max(16, 640 * bp), 16, 8);
        g.fill();
      }
      if (n >= 1000) {
        g.font = font(800, 16);
        g.fillStyle = "#3DDC97";
        g.fillText("✓ ALL PASSED", 470, 738);
      }
      // final flash: a grid of green dots
      const flash = seg(p, 0.86, 0.93) * (1 - seg(p, 0.95, 1));
      if (flash > 0) {
        g.fillStyle = `rgba(61,220,151,${0.55 * flash})`;
        for (let gx = 40; gx < SW; gx += 34) for (let gy = 150; gy < 640; gy += 34) {
          g.beginPath();
          g.arc(gx, gy, 5, 0, Math.PI * 2);
          g.fill();
        }
      }
    };

    const drawResult = (g: CanvasRenderingContext2D, t: number) => {
      const p = seg(t, T.result + 0.1, T.push);
      const head = "60% less manual work";
      const n = Math.floor(head.length * easeOut(seg(p, 0.02, 0.35)));
      const sc = mix(0.9, 1, easeOut(seg(p, 0, 0.3)));
      g.save();
      g.translate(SW / 2, 330);
      g.scale(sc, sc);
      g.textAlign = "center";
      g.font = font(800, 76);
      g.fillStyle = "#FFFFFF";
      g.shadowColor = "#3DDC97";
      g.shadowBlur = 30;
      const shown = head.slice(0, n);
      const pct = shown.slice(0, Math.min(3, shown.length));
      const rest = shown.slice(3);
      const fullW = g.measureText(head).width;
      g.textAlign = "left";
      g.fillStyle = "#3DDC97";
      g.fillText(pct, -fullW / 2, 0);
      g.fillStyle = "#FFFFFF";
      g.fillText(rest, -fullW / 2 + g.measureText("60%").width, 0);
      g.restore();
      const bars: [string, number, number, string][] = [
        ["Before", 500, 1, "rgba(255,255,255,0.3)"],
        ["After", 200, 0.4, "#3DDC97"],
      ];
      bars.forEach(([name, v, w, c], i) => {
        const q = easeInOut(seg(p, 0.3 + i * 0.12, 0.7 + i * 0.12));
        const y = 430 + i * 80;
        g.font = font(600, 18);
        g.fillStyle = "rgba(255,255,255,0.7)";
        g.fillText(name, 200, y + 22);
        g.fillStyle = "rgba(255,255,255,0.06)";
        rr(g, 300, y, 620, 30, 15);
        g.fill();
        g.fillStyle = c;
        if (q > 0) {
          rr(g, 300, y, Math.max(30, 620 * w * q), 30, 15);
          g.fill();
        }
        g.font = font(700, 18);
        g.fillStyle = i ? "#3DDC97" : "rgba(255,255,255,0.7)";
        g.fillText(`${Math.round(v * q)} / day`, 940, y + 22);
      });
      g.textAlign = "center";
      g.font = font(500, 14);
      g.fillStyle = "rgba(255,255,255,0.38)";
      g.fillText("Tickets handled by people. Illustrative example.", SW / 2, 640);
      g.textAlign = "left";
    };

    const stageAt = (t: number): StageKey => {
      let k: StageKey = "open";
      ORDER.forEach((s) => {
        if (t >= T[s]) k = s;
      });
      return k;
    };

    // crossfade between stage views on the screen
    const viewAlpha = (k: StageKey, t: number) => seg(t, T[k] + 0.05, T[k] + 0.45) * (1 - seg(t, stageEnd(k) - 0.05, stageEnd(k) + 0.3));

    let lastKey = "";
    const drawScreen = (t: number) => {
      if (!sg) return;
      const key = `${Math.round(t * 30)}`;
      if (key === lastKey) return;
      lastKey = key;
      const g = sg;
      g.setTransform(screenScale, 0, 0, screenScale, 0, 0);
      g.globalAlpha = 1;
      g.fillStyle = "#0F1B2A";
      g.fillRect(0, 0, SW, SH);
      const grd = g.createRadialGradient(SW / 2, SH / 2, 50, SW / 2, SH / 2, SW * 0.7);
      grd.addColorStop(0, "rgba(70,171,222,0.07)");
      grd.addColorStop(1, "rgba(0,0,0,0.25)");
      g.fillStyle = grd;
      g.fillRect(0, 0, SW, SH);
      const k = stageAt(t);
      // top bar
      if (t >= T.brief) {
        g.fillStyle = "rgba(255,255,255,0.03)";
        g.fillRect(0, 0, SW, 64);
        ["#FF6B6B", "#FFD984", "#3DDC97"].forEach((c, i) => {
          g.fillStyle = c;
          g.beginPath();
          g.arc(30 + i * 22, 32, 6, 0, Math.PI * 2);
          g.fill();
        });
        g.font = font(600, 18);
        g.fillStyle = "rgba(255,255,255,0.86)";
        g.fillText("Exilence Studio", 110, 39);
        g.font = font(500, 18);
        g.fillStyle = "rgba(255,255,255,0.4)";
        g.fillText("/  Client: support automation", 252, 39);
        const a = agentOf(k);
        const pill = k === "result" ? "SHIPPED" : a ? `${a.role.toUpperCase()} · ${a.name.toUpperCase()}` : "NEW BRIEF";
        const pc = k === "result" ? "#3DDC97" : a ? a.css : "#FF7A7A";
        g.font = font(700, 13);
        const pw = g.measureText(pill).width + 40;
        g.strokeStyle = pc;
        g.lineWidth = 1.5;
        rr(g, SW - pw - 24, 16, pw, 32, 16);
        g.stroke();
        g.fillStyle = pc;
        g.fillText(pill, SW - pw - 4, 37);
      }
      // open: the logo pulses once in the middle
      if (k === "open") {
        const lp = seg(t, 0.6, 1.2) * (1 - seg(t, 1.9, 2.4));
        if (lp > 0 && logoImg.complete && logoImg.naturalWidth) {
          const lw = 360;
          const lh = (lw * logoImg.naturalHeight) / logoImg.naturalWidth;
          g.globalAlpha = lp;
          g.drawImage(logoImg, SW / 2 - lw / 2, SH / 2 - lh / 2, lw, lh);
          g.globalAlpha = 1;
        }
      }
      // brief + research share the ticket view
      const ta = Math.max(viewAlpha("brief", t), viewAlpha("research", t));
      if (ta > 0) {
        g.globalAlpha = ta;
        drawBrief(g, t);
        g.globalAlpha = 1;
      }
      const views: [StageKey, (g: CanvasRenderingContext2D, t: number) => void][] = [
        ["design", drawDesign],
        ["build", drawBuild],
        ["launch", drawLaunch],
        ["test", drawTest],
      ];
      views.forEach(([vk, fn]) => {
        const va = viewAlpha(vk, t);
        if (va <= 0) return;
        g.save();
        g.globalAlpha = va;
        fn(g, t);
        g.restore();
      });
      if (t >= T.design && k !== "result") cornerChips(g, t);
      if (t >= T.result) {
        g.globalAlpha = seg(t, T.result, T.result + 0.4);
        drawResult(g, t);
        g.globalAlpha = 1;
      }
      // scanlines
      g.fillStyle = "rgba(255,255,255,0.016)";
      for (let y = 0; y < SH; y += 4) g.fillRect(0, y, SW, 1);
      screenTex.needsUpdate = true;
    };

    // the pop-out chat widget texture (drawn once, fully assembled)
    if (pg) {
      pg.clearRect(0, 0, 420, 520);
      pg.save();
      pg.scale(420 / 400, 520 / 600);
      drawChat(pg, 0, 0, 400, 600, 1, 0);
      pg.restore();
      popTex.needsUpdate = true;
    }

    // where each agent's beam lands on the screen
    const beamTarget = (a: Agent, idx: number, t: number, out: THREE.Vector3) => {
      const k = a.stage;
      const p = progress(k, t, 0.45, 0.2);
      if (k === "research") {
        const rp = progress("research", t, 0.2, 0.3);
        const x = rp < 0.5 ? mix(0, SW, seg(rp, 0, 0.45)) : 900;
        return screenPoint(x, rp < 0.5 ? 470 : 420, out);
      }
      if (k === "design") {
        const pts: [number, number][] = [[235, 368], [615, 368], [995, 368], [615, 598]];
        const pi = Math.min(3, Math.floor(p * 4));
        return screenPoint(pts[pi][0], pts[pi][1], out);
      }
      if (k === "build") return idx === 0 ? screenPoint(380, 260 + 300 * p, out) : screenPoint(940, 200 + 380 * p, out);
      if (k === "launch") return screenPoint(220 + Math.min(2, Math.floor(p * 3.4)) * 350, 400, out);
      return screenPoint(600 + 400 * Math.sin(t * 2), mix(140, 640, easeInOut(seg(p, 0, 0.6))), out);
    };

    // ---------- HUD ----------
    const stepEls = Array.from(stepsEl.querySelectorAll<HTMLLIElement>("li"));
    const stepFills = stepEls.map((li) => li.querySelector("b"));
    const stepState: string[] = stepEls.map(() => "");
    const stepFill: number[] = stepEls.map(() => -1);
    let capIdx = -1;
    let typed = -1;
    const updateHud = (t: number) => {
      STEPS.forEach((s, i) => {
        const end = s.key === "result" ? T.push : stageEnd(s.key);
        const state = t >= end ? "is-done" : t >= T[s.key] ? "is-active" : "";
        if (state !== stepState[i]) {
          stepState[i] = state;
          stepEls[i].className = `ali-step ${state}`;
        }
        const f = Math.round(seg(t, T[s.key], end - 0.05) * 100) / 100;
        const fill = stepFills[i];
        if (f !== stepFill[i] && fill) {
          stepFill[i] = f;
          (fill as HTMLElement).style.transform = `scaleX(${f})`;
        }
      });
      const k = stageAt(t);
      const ci = CAPTIONS.findIndex((c) => c.stage === k);
      const cap = CAPTIONS[ci];
      if (ci !== capIdx) {
        capIdx = ci;
        typed = -1;
        const agent = cap.agent ? AGENTS.find((a) => a.id === cap.agent) : null;
        const color = agent ? agent.css : k === "brief" ? "#FF7A7A" : k === "result" ? "#3DDC97" : "#59FFF1";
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
      const n = Math.min(cap.line.length, Math.max(0, Math.floor((t - T[k] - 0.15) * TYPE_SPEED)));
      if (n !== typed) {
        typed = n;
        lineEl.textContent = cap.line.slice(0, n);
      }
    };

    // ---------- per-frame update (a pure function of time) ----------
    const tmpA = new THREE.Vector3();
    const tmpB = new THREE.Vector3();
    const tmpDir = new THREE.Vector3();
    const camPos = new THREE.Vector3();
    const lookAt = new THREE.Vector3();
    const camRight = new THREE.Vector3();
    const handPt = new THREE.Vector3();

    const update = (t: number) => {
      const env = easeOut(seg(t, 0.1, 1.4));
      gridMat.opacity = 0.25 * env;
      poolMat.opacity = 0.3 * env;
      starMat.opacity = 0.85 * env;
      dustMat.opacity = 0.7 * env;
      stars.rotation.y = t * 0.008;
      dust.rotation.y = t * 0.02;
      dust.position.y = (t * 0.05) % 1;
      const floor = L.floor;
      grid.position.y = floor;
      pool.position.set(0, floor + 0.005, 0.4);
      pulses.forEach(({ ring, m }, i) => {
        const pp = seg(t, 0.3 + i * 0.55, 2.4 + i * 0.55);
        ring.position.set(0, floor + 0.01, 0.4);
        ring.scale.setScalar(0.5 + easeOut(pp) * 11);
        m.opacity = pp > 0 && pp < 1 ? 0.7 * (1 - pp) : 0;
      });

      // screen: fades in, faint white edge glow; a small shake while the tickets pile up
      const on = easeOut(seg(t, 0.2, 1.1));
      screenMat.opacity = on;
      bezelMat.opacity = on;
      const shake = seg(t, T.brief + 1.2, T.brief + 1.6) * (1 - seg(t, T.research - 0.3, T.research));
      screenGroup.position.set(S.x + Math.sin(t * 47) * 0.012 * shake, S.y + Math.sin(t * 61) * 0.008 * shake, S.z);
      const resultGlow = seg(t, T.result, T.result + 1);
      edgeMat.opacity = on * (0.18 + 0.12 * resultGlow) + 0.04 * Math.sin(t * 2.2) * on;
      edgeMat.color.setRGB(mix(0.55, 0.45, resultGlow), mix(0.8, 1, resultGlow), mix(1, 0.75, resultGlow));
      drawScreen(t);

      // chat widget pops out of the screen at launch, settles back during test
      const popIn = easeOut(seg(t, T.launch + 1.2, T.launch + 1.8));
      const popOut = easeIn(seg(t, T.test + 0.6, T.test + 1.1));
      const pk = popIn * (1 - popOut);
      popMat.opacity = pk;
      pop.position.set(W / 2 - 0.85, -0.1 + 0.15 * pk, 0.1 + 0.75 * pk);
      pop.rotation.y = -0.18 * pk;
      pop.visible = pk > 0.001;

      // camera: dolly in from high, lean towards the active agent, then push through the screen
      const intro = easeInOut(seg(t, 0, 2.6));
      const k = stageAt(t);
      const active = agentOf(k);
      let lean = 0;
      AGENTS.forEach((a) => {
        const w = seg(t, T[a.stage], T[a.stage] + 0.8) * (1 - seg(t, stageEnd(a.stage) - 0.3, stageEnd(a.stage) + 0.5));
        lean += a.side * w;
      });
      void active;
      const az = 0.09 * lean + 0.03 * Math.sin(t * 0.3);
      const el = mix(0.42, 0.24, intro);
      const dist = L.dist * mix(1.32, 1, intro) * (k === "build" ? 1.03 : 1);
      camPos.set(Math.sin(az) * Math.cos(el) * dist, L.lookY + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
      lookAt.set(0, L.lookY, 0);
      const push = easeIn(seg(t, T.push, T.end));
      if (push > 0) {
        camPos.lerp(tmpA.set(S.x, S.y, S.z - 2), push);
        lookAt.lerp(tmpB.set(S.x, S.y, S.z - 6), push);
        stars.scale.setScalar(1 - 0.5 * push);
      } else {
        stars.scale.setScalar(1);
      }
      camera.position.copy(camPos);
      camera.lookAt(lookAt);
      if (bloom) bloom.strength = 0.8 + 1.2 * push;
      camRight.setFromMatrixColumn(camera.matrixWorld, 0);
      camRight.y = 0;
      camRight.normalize();

      const gather = seg(t, T.result, T.result + 0.8);
      rigs.forEach((rig, i) => {
        const a = AGENTS[i];
        const s = T[a.stage];
        const e = stageEnd(a.stage);
        const pad = L.pads[i];
        // pedestal: dim pool of light from the start, bright while its agent is there
        const padOn = easeOut(seg(t, 0.6 + i * 0.12, 1.4 + i * 0.12));
        const reveal = easeInOut(seg(t, s, s + ENTER));
        const walk = easeInOut(seg(t, s + ENTER, s + ENTER + WALK)) - easeInOut(seg(t, e - WALK, e));
        const lit = Math.max(0.15, reveal * (t >= e ? 0.6 : 1), gather);
        rig.pad.position.set(pad.x, floor + 0.012, pad.z);
        rig.padMat.opacity = padOn * lit * (1 - 0.5 * walk);
        rig.padOuterMat.opacity = padOn * lit * 0.6 * (0.8 + 0.2 * Math.sin(t * 4 + i));
        rig.padGlowMat.opacity = padOn * (0.2 + 0.7 * lit) * (1 - 0.5 * walk);

        // entrance ring rises and fades while the hologram scans in
        const er = seg(t, s, s + ENTER + 0.2);
        rig.enterRing.position.set(pad.x, floor + 0.02 + er * L.charH * 0.9, pad.z);
        rig.enterRing.scale.setScalar(mix(0.6, 1.3, er));
        rig.enterMat.opacity = er > 0 && er < 1 ? 1 - er : 0;

        // position: pedestal -> screen and back, with a light step bounce
        tmpA.copy(pad).lerp(L.work[i], walk);
        const step = Math.abs(Math.sin(walk * Math.PI * 3)) * 0.04 * (walk > 0 && walk < 1 ? 1 : 0);
        const breathe = 1 + 0.02 * Math.sin((t * Math.PI * 2) / 3 + i);
        const h = L.charH * breathe;
        const w = h * ART_ASPECT;
        // billboard: face the camera around the vertical axis only
        const yaw = Math.atan2(camera.position.x - tmpA.x, camera.position.z - tmpA.z);
        rig.body.position.set(tmpA.x, floor - ART_FEET * h + step, tmpA.z);
        rig.body.rotation.set(0, yaw, 0);
        rig.body.scale.set(w, h, 1);
        const working = walk > 0.95 ? 1 : 0;
        const bright = t >= e && gather <= 0 ? 0.62 : mix(0.82, 1, working);
        rig.bodyU.reveal.value = reveal;
        rig.bodyU.bright.value = Math.max(bright, gather > 0 ? 1 : 0);
        rig.bodyU.time.value = t;
        rig.body.visible = reveal > 0.001 && !!rig.bodyU.map.value;
        // floor reflection: mirrored copy just under the floor
        rig.mirror.position.set(tmpA.x, floor + ART_FEET * h, tmpA.z);
        rig.mirror.rotation.set(0, yaw, 0);
        rig.mirror.scale.set(w, -h, 1);
        rig.mirrorU.reveal.value = reveal;
        rig.mirrorU.bright.value = rig.bodyU.bright.value;
        rig.mirrorU.time.value = t;
        rig.mirror.visible = rig.body.visible;
        // shadow
        rig.shadow.position.set(tmpA.x, floor + 0.008, tmpA.z + 0.05);
        rig.shadow.scale.set(w * 1.3, w * 1.3, 1);
        rig.shadowMat.opacity = 0.55 * reveal;
        // label above the pedestal before anyone arrives, above the agent afterwards
        rig.label.position.set(tmpA.x, floor + (reveal > 0 ? h + 0.2 : 0.55), tmpA.z);
        rig.labelMat.opacity = portrait ? 0 : padOn * 0.6 * (1 - clamp01(reveal * 3));

        // beams from the agent's tool to the screen
        const beamOn = seg(t, s + ENTER + WALK - 0.1, s + ENTER + WALK + 0.15) * (1 - seg(t, e - WALK - 0.3, e - WALK));
        rig.beams.forEach((b, bi) => {
          const vis = beamOn > 0.001;
          b.mesh.visible = vis;
          b.spark.visible = vis;
          b.packets.forEach((pk2) => (pk2.visible = vis));
          if (!vis) return;
          const [hu, v] = a.hands[bi];
          const u = a.flip ? 1 - hu : hu;
          handPt.copy(rig.body.position).addScaledVector(camRight, (u - 0.5) * w);
          handPt.y += v * h;
          beamTarget(a, bi, t, tmpB);
          tmpDir.subVectors(tmpB, handPt);
          const len = tmpDir.length();
          b.mesh.position.copy(handPt).addScaledVector(tmpDir, 0.5);
          b.mesh.quaternion.setFromUnitVectors(up, tmpDir.clone().normalize());
          const pulse = 1 + 0.5 * Math.sin(t * 22 + bi);
          b.mesh.scale.set(pulse, len, pulse);
          b.mat.opacity = 0.85 * beamOn;
          b.packets.forEach((pk2, pi) => {
            const f = (t * 1.5 + pi / b.packets.length + bi * 0.1) % 1;
            pk2.position.copy(handPt).addScaledVector(tmpDir, f);
          });
          b.packetMat.opacity = beamOn;
          b.spark.position.copy(tmpB);
          b.spark.scale.setScalar(0.26 + 0.08 * Math.sin(t * 14 + bi));
          b.sparkMat.opacity = beamOn;
        });
      });

      root.style.opacity = String(1 - easeInOut(seg(t, T.fade, T.end)));
      updateHud(t);
    };

    const render = () => {
      if (composer) composer.render();
      else renderer.render(scene, camera);
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      portrait = w / h < 0.9;
      L = layout();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      composer?.setSize(w, h);
      scene.fog = new THREE.FogExp2(BG, 0.5 / L.dist);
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
      const dt = Math.min(0.25, (now - last) / 1000); // real time on slow GPUs, absorbs tab switches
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
        lastKey = "";
        update(t);
        render();
      },
      finish: () => finish(true),
    };
    if (debug) (window as unknown as { __exilenceAssembly?: typeof debugApi }).__exilenceAssembly = debugApi;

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
    <div ref={rootRef} className="ali-root" data-nosnippet role="dialog" aria-label="Exilence intro: the AI team builds a support assistant">
      <style>{INTRO_CSS}</style>
      <canvas ref={canvasRef} className="ali-canvas" aria-hidden="true" />
      <div className="ali-vignette" aria-hidden="true" />
      <div className="ali-top">
        <div className="ali-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ali-logo" src="/logo.png" alt="Exilence" />
          <span className="ali-kicker">
            <i />
            Assembly line
          </span>
        </div>
        <button type="button" className="ali-skip" onClick={() => finish(true)}>
          Skip intro
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
      <ol ref={stepsRef} className="ali-steps" aria-hidden="true">
        {STEPS.map((s, i) => (
          <li key={s.key} className="ali-step" style={{ ["--c" as string]: s.css }}>
            <span className="ali-n">{String(i + 1).padStart(2, "0")}</span>
            <i>
              <b />
            </i>
            <span className="ali-l">{s.label}</span>
          </li>
        ))}
      </ol>
      <div ref={captionRef} className="ali-caption">
        <div className="ali-avatar">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={avatarRef} src="/brand/exilence-mark.webp" alt="" className="is-mark" />
        </div>
        <div className="ali-text">
          <div className="ali-who">
            <b ref={whoRef}>Exilence</b>
            <span ref={roleRef}>AI build team</span>
          </div>
          <div className="ali-line" aria-live="polite">
            <span ref={lineRef} />
            <span className="ali-caret" />
          </div>
        </div>
      </div>
    </div>,
    portalTarget
  );
}
