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
 * "The Convergence" intro (about 20 s, skippable).
 *
 * The camera flies forward through a dark nebula. A client brief glows as an orb, shatters, and five
 * energy trails race off into the dark. The camera follows them through five worlds, one per agent:
 * Aurora's gold data nebula, Atom's cyan crystals, Nexa's magenta code helix, Sage's purple launch
 * ripples and Lumi's blue test grid. In each, the agent materialises (always facing the camera) and
 * conjures a tilted holographic screen with their result; the camera dives through that screen into
 * the next world. Finally the five energy streams spiral together, collide, and the finished product
 * appears as a 3D object with the team around it. The camera orbits it, then pushes into the site.
 *
 * Timing lives in T / WORLD_START (seconds). Review frame by frame:
 *   /?intro=replay&introdebug=1&introat=9    or    window.__exilenceConvergence.seek(9)
 */

type AgentId = "aurora" | "atom" | "nexa" | "sage" | "lumi";
type StepKey = "brief" | "research" | "design" | "build" | "launch" | "test" | "result";

const ART_VERSION = "final-agents-v6";
const artUrl = (id: AgentId) => `/agents/final/${id}-final.webp?v=${ART_VERSION}`;
const ART_ASPECT = 880 / 1100; // art canvases are 880x1100, feet about 3.2% above the bottom edge
const ART_FEET = 0.032;

type Agent = {
  id: AgentId;
  name: string;
  role: string;
  step: StepKey;
  color: number;
  css: string;
  rgb: string;
  side: -1 | 0 | 1; // which side of their hologram they stand on
  hands: [number, number][]; // where their gesture is in the art (u, v from bottom-left)
  line: string;
};

const AGENTS: Agent[] = [
  { id: "aurora", name: "Aurora", role: "Research", step: "research", color: 0xffc94d, css: "#FFD984", rgb: "255,201,77", side: 1, hands: [[0.13, 0.84]], line: "68% are the same 12 questions. I see the pattern." },
  { id: "atom", name: "Atom", role: "Architecture", step: "design", color: 0x3ff5ff, css: "#59FFF1", rgb: "63,245,255", side: 1, hands: [[0.33, 0.77]], line: "AI handles answers. People handle edge cases." },
  { id: "nexa", name: "Nexa", role: "Build", step: "build", color: 0xf05cff, css: "#F06BFF", rgb: "240,92,255", side: 0, hands: [[0.17, 0.82], [0.82, 0.82]], line: "Built the agent. Plugged it into the helpdesk." },
  { id: "sage", name: "Sage", role: "Launch", step: "launch", color: 0xa77bff, css: "#B896FF", rgb: "167,123,255", side: -1, hands: [[0.86, 0.66]], line: "Live on chat and email, with handoff to the team." },
  { id: "lumi", name: "Lumi", role: "Test", step: "test", color: 0x4fb8ff, css: "#66D8FF", rgb: "79,184,255", side: 1, hands: [[0.26, 0.84]], line: "1,000 real tickets. Every one answered correctly." },
];

// Timeline (seconds).
const WORLD_START = [2.6, 5.4, 8.2, 11.0, 13.8];
const WORLD_LEN = 2.8;
const T = {
  shatter: 1.95,
  conv: 16.6, // streams start spiralling in
  burst: 17.6, // they collide, the product appears
  push: 19.3,
  fade: 19.8,
  end: 20.3,
};

const STEPS: { key: StepKey; label: string; css: string; start: number; end: number }[] = [
  { key: "brief", label: "Brief", css: "#FF7A7A", start: 0, end: WORLD_START[0] },
  ...AGENTS.map((a, i) => ({ key: a.step, label: a.role === "Architecture" ? "Design" : a.role, css: a.css, start: WORLD_START[i], end: WORLD_START[i] + WORLD_LEN })),
  { key: "result", label: "Result", css: "#3DDC97", start: T.conv, end: T.push },
];

const BRIEF_LINE = "500 support tickets a day. Most are repeats. Let's solve it.";
const RESULT_LINE = "From first idea to production. That's Exilence.";
const TYPE_SPEED = 44;
const BG = 0x02050c;

const CODE = [
  'import { createAgent } from "@exilence/agents";',
  "",
  "const support = createAgent({",
  '  model: "support-v2",',
  "  knowledge: helpdesk.articles,",
  "  tools: [orders.lookup, refunds.status],",
  "});",
  "",
  'support.on("ticket", async (t) => {',
  "  if (t.confidence < 0.8)",
  "    return handoff(t, team);",
  "  return support.reply(t);",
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
const bell = (t: number, c: number, w: number) => Math.exp(-Math.pow((t - c) / w, 2));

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

// Agent art: hologram scan entrance and brightness.
const AGENT_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const AGENT_FRAG = /* glsl */ `
  uniform sampler2D map;
  uniform float reveal;
  uniform float bright;
  uniform float opacity;
  uniform float time;
  uniform vec3 tint;
  varying vec2 vUv;
  void main() {
    float cut = reveal * 1.16 - 0.08;
    float y = vUv.y;
    if (y > cut) discard;
    vec2 uv = vUv;
    float edge = smoothstep(cut - 0.08, cut, y) * step(reveal, 0.999);
    float band = step(0.5, fract(time * 7.0 + y * 9.0)) * edge;
    uv.x += band * 0.014 * sin(time * 60.0 + y * 80.0);
    vec4 tex = texture2D(map, uv);
    float a = tex.a * opacity;
    if (a < 0.03) discard;
    float scan = 1.0 - 0.2 * (1.0 - reveal) * step(0.5, fract(y * 140.0 + time * 3.0));
    vec3 col = tex.rgb * bright * scan + tint * edge * 2.0;
    gl_FragColor = vec4(col, a);
  }
`;

// Holographic screen: translucent panel, glowing edges, scanlines, a sweep, and a reveal from the centre line.
const HOLO_FRAG = /* glsl */ `
  uniform sampler2D map;
  uniform float reveal;
  uniform float opacity;
  uniform float time;
  uniform float aspect;
  uniform vec3 color;
  varying vec2 vUv;
  void main() {
    vec2 uv = vUv;
    float r = abs(uv.y - 0.5) * 2.0;
    if (r > reveal) discard;
    float jitter = step(0.97, fract(sin(floor(time * 18.0) * 91.7 + floor(uv.y * 40.0)) * 43758.5)) * (1.0 - reveal) * 0.03;
    uv.x += jitter;
    vec4 tex = texture2D(map, uv);
    float d = min(min(uv.x, 1.0 - uv.x) * aspect, min(uv.y, 1.0 - uv.y));
    float edge = smoothstep(0.022, 0.0, d);
    float halo = smoothstep(0.12, 0.0, d) * 0.25;
    float scan = 0.82 + 0.18 * sin(uv.y * 420.0 - time * 9.0);
    float sweep = smoothstep(0.06, 0.0, abs(fract(time * 0.45) - (1.0 - uv.y))) * 0.35;
    float line = smoothstep(0.04, 0.0, abs(r - reveal)) * step(reveal, 0.995);
    vec3 col = color * 0.06 + tex.rgb * scan + color * (edge * 2.0 + halo * 0.8 + sweep * 0.5 + line * 3.0);
    float a = (0.34 + 0.6 * tex.a + edge + halo + line) * opacity;
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
  }
`;

const INTRO_CSS = `
.cvi-root{position:fixed;inset:0;z-index:9999;overflow:hidden;background:#02050c;color:#fff;font-family:inherit}
.cvi-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.cvi-vignette{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,transparent 52%,rgba(0,0,0,.66) 100%)}
.cvi-flash{position:absolute;inset:0;pointer-events:none;opacity:0;mix-blend-mode:screen}
.cvi-top{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:22px 30px;pointer-events:none}
.cvi-brand{display:flex;align-items:center;gap:16px}
.cvi-logo{height:26px;width:auto;display:block}
.cvi-kicker{display:flex;align-items:center;gap:8px;padding:6px 11px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);font-size:10.5px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:rgba(255,255,255,.66)}
.cvi-kicker i{width:6px;height:6px;border-radius:50%;background:var(--c,#59FFF1);box-shadow:0 0 10px var(--c,#59FFF1);animation:cvi-pulse 1.1s ease-in-out infinite}
.cvi-skip{pointer-events:auto;display:flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(10,16,22,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:rgba(255,255,255,.86);font-size:13px;font-weight:500;cursor:pointer;transition:background .2s,border-color .2s,color .2s}
.cvi-skip:hover{background:rgba(89,255,241,.12);border-color:rgba(89,255,241,.5);color:#fff}
.cvi-skip:focus-visible{outline:2px solid #59FFF1;outline-offset:3px}
.cvi-steps{position:absolute;left:30px;top:50%;transform:translateY(-50%);margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:15px;pointer-events:none}
.cvi-step{display:grid;grid-template-columns:22px 40px auto;align-items:center;gap:10px;color:rgba(255,255,255,.3);transition:color .35s}
.cvi-step .cvi-n{font-size:10px;font-weight:600;letter-spacing:.08em;font-variant-numeric:tabular-nums}
.cvi-step i{position:relative;display:block;height:3px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}
.cvi-step b{position:absolute;inset:0;transform-origin:left center;transform:scaleX(0);background:var(--c);box-shadow:0 0 8px var(--c)}
.cvi-step .cvi-l{font-size:11.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase}
.cvi-step.is-done{color:rgba(255,255,255,.6)}
.cvi-step.is-active{color:#fff}
.cvi-step.is-active .cvi-l{text-shadow:0 0 14px var(--c)}
.cvi-caption{--c:#59FFF1;position:absolute;left:50%;bottom:28px;transform:translateX(-50%);width:min(640px,calc(100% - 32px));display:flex;align-items:center;gap:14px;padding:11px 20px 11px 11px;border-radius:20px;border:1px solid rgba(255,255,255,.09);background:rgba(4,8,16,.7);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 24px 70px rgba(0,0,0,.5);pointer-events:none}
.cvi-avatar{position:relative;flex:none;width:48px;height:48px;border-radius:50%;overflow:hidden;border:2px solid var(--c);box-shadow:0 0 20px color-mix(in srgb,var(--c) 55%,transparent);background:#0b1218;transition:border-color .3s}
.cvi-avatar img{position:absolute;left:50%;top:0;width:230%;height:auto;transform:translate(-50%,-2%)}
.cvi-avatar img.is-mark{width:70%;top:50%;transform:translate(-50%,-50%)}
.cvi-text{min-width:0;flex:1}
.cvi-who{display:flex;align-items:baseline;gap:8px;margin-bottom:3px}
.cvi-who b{font-size:13px;font-weight:700;color:var(--c)}
.cvi-who span{font-size:10.5px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.45)}
.cvi-line{font-size:16px;line-height:1.4;color:#EAF6F7;min-height:1.4em}
.cvi-caret{display:inline-block;width:2px;height:1.05em;margin-left:2px;vertical-align:-3px;background:var(--c);animation:cvi-blink .8s steps(1) infinite}
@keyframes cvi-pulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes cvi-blink{0%,100%{opacity:1}50%{opacity:0}}
@media (max-width:767px){
  .cvi-top{padding:16px}
  .cvi-logo{height:20px}
  .cvi-kicker{display:none}
  .cvi-skip{padding:8px 13px;font-size:12px}
  .cvi-steps{left:14px;right:14px;top:62px;transform:none;flex-direction:row;gap:5px}
  .cvi-step{flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:6px}
  .cvi-step .cvi-n{display:none}
  .cvi-step i{width:100%}
  .cvi-step .cvi-l{font-size:8px;letter-spacing:.06em}
  .cvi-caption{bottom:16px;gap:11px;padding:10px 14px 10px 10px;border-radius:16px}
  .cvi-avatar{width:42px;height:42px}
  .cvi-line{font-size:14px}
}
`;

type Props = { onComplete?: () => void; onReady?: () => void };

export default function ConvergenceIntro({ onComplete, onReady }: Props) {
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const kickerRef = useRef<HTMLSpanElement>(null);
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
    const flashEl = flashRef.current;
    const kickerEl = kickerRef.current;
    const stepsEl = stepsRef.current;
    const captionEl = captionRef.current;
    const avatarEl = avatarRef.current;
    const whoEl = whoRef.current;
    const roleEl = roleRef.current;
    const lineEl = lineRef.current;
    if (!root || !canvas || !flashEl || !kickerEl || !stepsEl || !captionEl || !avatarEl || !whoEl || !roleEl || !lineEl) return undefined;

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
    scene.fog = new THREE.FogExp2(BG, 0.024);
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.05, 400);

    let composer: EffectComposer | null = null;
    let bloom: UnrealBloomPass | null = null;
    if (!low) {
      composer = new EffectComposer(renderer);
      composer.setPixelRatio(dpr);
      composer.setSize(window.innerWidth, window.innerHeight);
      composer.addPass(new RenderPass(scene, camera));
      bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.9, 0.5, 0.82);
      composer.addPass(bloom);
      composer.addPass(new OutputPass());
    }

    scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x0a1220, 1.0));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(3, 6, 8);
    scene.add(keyLight);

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
        r.addColorStop(0.4, `rgba(${rgb},${inner * 0.32})`);
        r.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = r;
        g.fillRect(0, 0, w, h);
      });
    const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
    };
    const whiteGlow = radialTex("255,255,255", 1);
    const dotTex = canvasTex(64, 64, (g, w, h) => {
      const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      r.addColorStop(0, "rgba(255,255,255,1)");
      r.addColorStop(0.35, "rgba(255,255,255,0.55)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, w, h);
    });
    const spriteMat = (color: THREE.Color, map: THREE.Texture = whiteGlow, opacity = 0) =>
      keep(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity }));
    const additive = (o: THREE.MeshBasicMaterialParameters) =>
      keep(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, ...o }));
    const pointsMat = (color: THREE.Color | number, size: number, vertexColors = false) =>
      keep(
        new THREE.PointsMaterial({
          color: vertexColors ? 0xffffff : color,
          size,
          map: dotTex,
          vertexColors,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          opacity: 1,
        })
      );
    const up = new THREE.Vector3(0, 1, 0);
    const r1 = rand(11);
    const scale = low ? 0.55 : 1;

    // ---------- world layout (fixed in space, along the flight path) ----------
    const CENTERS = [
      new THREE.Vector3(2.6, 0.4, -36),
      new THREE.Vector3(-2.8, -0.4, -64),
      new THREE.Vector3(2.2, 0.8, -92),
      new THREE.Vector3(-2.4, 0.0, -120),
      new THREE.Vector3(2.0, -0.4, -148),
    ];
    const ORB = new THREE.Vector3(0, 0.2, -12);
    const F = new THREE.Vector3(0, 0.3, -180); // where everything converges

    // ---------- starfield (two layers: a deep tube we fly through, and a far sky that follows the camera) ----------
    const tubeCount = Math.round(2600 * scale);
    const tubePos = new Float32Array(tubeCount * 3);
    const tubeCol = new Float32Array(tubeCount * 3);
    const tint = new THREE.Color();
    for (let i = 0; i < tubeCount; i += 1) {
      const a = r1() * Math.PI * 2;
      const rad = 4 + Math.pow(r1(), 0.7) * 40;
      tubePos.set([Math.cos(a) * rad, Math.sin(a) * rad * 0.7, 20 - r1() * 230], i * 3);
      tint.setHSL(0.55 + r1() * 0.15, 0.6, 0.6 + r1() * 0.35);
      tubeCol.set([tint.r, tint.g, tint.b], i * 3);
    }
    const tubeGeo = keep(new THREE.BufferGeometry());
    tubeGeo.setAttribute("position", new THREE.BufferAttribute(tubePos, 3));
    tubeGeo.setAttribute("color", new THREE.BufferAttribute(tubeCol, 3));
    const tubeMat = pointsMat(0xffffff, 0.13, true);
    tubeMat.opacity = 0;
    const tube = new THREE.Points(tubeGeo, tubeMat);
    scene.add(tube);

    const skyCount = Math.round(900 * scale);
    const skyPos = new Float32Array(skyCount * 3);
    for (let i = 0; i < skyCount; i += 1) {
      const th = r1() * Math.PI * 2;
      const ph = Math.acos(2 * r1() - 1);
      const rad = 150;
      skyPos.set([Math.sin(ph) * Math.cos(th) * rad, Math.cos(ph) * rad, Math.sin(ph) * Math.sin(th) * rad], i * 3);
    }
    const skyGeo = keep(new THREE.BufferGeometry());
    skyGeo.setAttribute("position", new THREE.BufferAttribute(skyPos, 3));
    const skyMat = keep(new THREE.PointsMaterial({ color: 0xcfe6ff, size: 0.9, map: dotTex, transparent: true, depthWrite: false, fog: false, opacity: 0, blending: THREE.AdditiveBlending }));
    const sky = new THREE.Points(skyGeo, skyMat);
    scene.add(sky);

    // nebula clouds: big soft sprites
    type Cloud = { sprite: THREE.Sprite; mat: THREE.SpriteMaterial; base: number };
    const clouds: Cloud[] = [];
    const addCloud = (pos: THREE.Vector3, rgb: string, size: number, base: number) => {
      const mat = keep(new THREE.SpriteMaterial({ map: radialTex(rgb, 0.7), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(pos);
      sprite.scale.setScalar(size);
      sprite.material.rotation = r1() * Math.PI;
      scene.add(sprite);
      clouds.push({ sprite, mat, base });
    };
    addCloud(new THREE.Vector3(-6, 3, -20), "40,110,200", 26, 0.32);
    addCloud(new THREE.Vector3(7, -2, -28), "70,60,190", 22, 0.26);
    addCloud(new THREE.Vector3(0, 0, -16), "60,170,220", 14, 0.22);

    // ---------- brief orb ----------
    const orbMat = keep(new THREE.MeshBasicMaterial({ color: glow(0xdff6ff, 1.6), transparent: true, opacity: 0 }));
    const orb = new THREE.Mesh(keep(new THREE.IcosahedronGeometry(0.55, 3)), orbMat);
    orb.position.copy(ORB);
    scene.add(orb);
    const orbHaloMat = spriteMat(glow(0x8fd8ff, 1.6));
    const orbHalo = new THREE.Sprite(orbHaloMat);
    orbHalo.position.copy(ORB);
    scene.add(orbHalo);
    const orbRingMat = additive({ color: glow(0x8fd8ff, 2), opacity: 0, side: THREE.DoubleSide });
    const orbRing = new THREE.Mesh(keep(new THREE.TorusGeometry(1, 0.012, 8, 120)), orbRingMat);
    orbRing.position.copy(ORB);
    scene.add(orbRing);
    const briefTex = canvasTex(640, 200, (g, w) => {
      g.textAlign = "center";
      g.font = font(700, 26);
      g.fillStyle = "#FF8A8A";
      g.fillText("C L I E N T   B R I E F", w / 2, 60);
      g.font = font(800, 54);
      g.fillStyle = "#FFFFFF";
      g.fillText("500 tickets a day", w / 2, 130);
      g.font = font(500, 26);
      g.fillStyle = "rgba(255,255,255,0.65)";
      g.fillText("Most are repeats", w / 2, 175);
    });
    const briefMat = keep(new THREE.SpriteMaterial({ map: briefTex, transparent: true, depthWrite: false, opacity: 0 }));
    const briefLabel = new THREE.Sprite(briefMat);
    briefLabel.scale.set(3.2, 1, 1);
    briefLabel.position.copy(ORB).add(new THREE.Vector3(0, 1.35, 0));
    scene.add(briefLabel);

    // shatter shards
    const shardCount = Math.round(260 * scale);
    const shardDir = new Float32Array(shardCount * 3);
    const shardPos = new Float32Array(shardCount * 3);
    const shardCol = new Float32Array(shardCount * 3);
    for (let i = 0; i < shardCount; i += 1) {
      const v = new THREE.Vector3(r1() - 0.5, r1() - 0.5, r1() - 0.5).normalize().multiplyScalar(1.5 + r1() * 5);
      shardDir.set([v.x, v.y, v.z], i * 3);
      const a = AGENTS[i % 5];
      tint.set(a.color).multiplyScalar(1.6);
      shardCol.set([tint.r, tint.g, tint.b], i * 3);
    }
    const shardGeo = keep(new THREE.BufferGeometry());
    shardGeo.setAttribute("position", new THREE.BufferAttribute(shardPos, 3));
    shardGeo.setAttribute("color", new THREE.BufferAttribute(shardCol, 3));
    const shardMat = pointsMat(0xffffff, 0.07, true);
    const shards = new THREE.Points(shardGeo, shardMat);
    scene.add(shards);

    // ---------- energy trails (comet: a glowing head and a fading tail of particles) ----------
    type Trail = { points: THREE.Points; pos: Float32Array; col: Float32Array; base: THREE.Color; head: THREE.Sprite; headMat: THREE.SpriteMaterial; n: number };
    const makeTrail = (color: number, n = 56, size = 0.2, headSize = 1.1): Trail => {
      const pos = new Float32Array(n * 3);
      const col = new Float32Array(n * 3);
      const geo = keep(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const points = new THREE.Points(geo, pointsMat(0xffffff, size, true));
      points.frustumCulled = false;
      scene.add(points);
      const headMat = spriteMat(glow(color, 2.2));
      const head = new THREE.Sprite(headMat);
      head.scale.setScalar(headSize);
      scene.add(head);
      return { points, pos, col, base: glow(color, 1.8), head, headMat, n };
    };
    const trailPt = new THREE.Vector3();
    const updateTrail = (tr: Trail, path: (h: number, out: THREE.Vector3) => void, h: number, len: number, alpha: number) => {
      const vis = alpha > 0.001 && h > 0;
      tr.points.visible = vis;
      tr.head.visible = vis && h < 1;
      if (!vis) return;
      for (let j = 0; j < tr.n; j += 1) {
        const hj = Math.min(1, h) - (j / tr.n) * len;
        const k = hj < 0 ? 0 : Math.pow(1 - j / tr.n, 1.6) * alpha;
        path(Math.max(0, hj), trailPt);
        // a little shimmer across the tail
        const wob = 0.06 * (j / tr.n);
        tr.pos[j * 3] = trailPt.x + Math.sin(j * 1.7 + h * 40) * wob;
        tr.pos[j * 3 + 1] = trailPt.y + Math.cos(j * 2.3 + h * 37) * wob;
        tr.pos[j * 3 + 2] = trailPt.z;
        tr.col[j * 3] = tr.base.r * k;
        tr.col[j * 3 + 1] = tr.base.g * k;
        tr.col[j * 3 + 2] = tr.base.b * k;
      }
      (tr.points.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
      (tr.points.geometry.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true;
      path(Math.min(1, h), tr.head.position);
      tr.headMat.opacity = alpha;
    };

    // opening trails: from the orb out to each world
    const seedTrails = AGENTS.map((a) => makeTrail(a.color, 56, 0.2, 1.2));
    const seedCtrl = AGENTS.map((_, i) => {
      const ang = (i / 5) * Math.PI * 2 + 0.4;
      return ORB.clone().add(new THREE.Vector3(Math.cos(ang) * 7, Math.sin(ang) * 4.5, -6));
    });
    const bez = (p0: THREE.Vector3, p1: THREE.Vector3, p2: THREE.Vector3, h: number, out: THREE.Vector3) => {
      const a = (1 - h) * (1 - h);
      const b = 2 * (1 - h) * h;
      const c = h * h;
      return out.set(p0.x * a + p1.x * b + p2.x * c, p0.y * a + p1.y * b + p2.y * c, p0.z * a + p1.z * b + p2.z * c);
    };

    // convergence streams: spiral in from all around F
    const convTrails = AGENTS.map((a) => makeTrail(a.color, 90, 0.26, 1.6));
    const convPath = (i: number) => (h: number, out: THREE.Vector3) => {
      const a0 = (i / 5) * Math.PI * 2;
      const ang = a0 + h * Math.PI * 2 * 0.9;
      const rad = 14 * Math.pow(1 - h, 1.25);
      const y = (i % 2 ? 1 : -1) * (3 + i * 0.7) * (1 - h);
      return out.set(F.x + Math.cos(ang) * rad, F.y + y, F.z + Math.sin(ang) * rad);
    };

    // ---------- holographic screens ----------
    type Holo = { mesh: THREE.Mesh; u: { [k: string]: THREE.IUniform }; canvas: HTMLCanvasElement; g: CanvasRenderingContext2D | null; tex: THREE.CanvasTexture; lastKey: string };
    const HW = 1024;
    const HH = 640;
    const holoScale = low ? 0.7 : 1;
    const holoGeo = keep(new THREE.PlaneGeometry(1, 1));
    const makeHolo = (color: number, w = HW, h = HH): Holo => {
      const c = document.createElement("canvas");
      c.width = Math.round(w * holoScale);
      c.height = Math.round(h * holoScale);
      const g = c.getContext("2d");
      const tex = keep(new THREE.CanvasTexture(c));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const u = {
        map: { value: tex },
        reveal: { value: 0 },
        opacity: { value: 1 },
        time: { value: 0 },
        aspect: { value: w / h },
        color: { value: glow(color, 1.1) },
      };
      const mat = keep(new THREE.ShaderMaterial({ uniforms: u, vertexShader: AGENT_VERT, fragmentShader: HOLO_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      const mesh = new THREE.Mesh(holoGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      return { mesh, u, canvas: c, g, tex, lastKey: "" };
    };

    // ---------- holographic screen contents (drawn in a 1024x640 space) ----------
    const header = (g: CanvasRenderingContext2D, a: Agent, title: string) => {
      g.font = font(700, 18);
      g.fillStyle = a.css;
      g.fillText(`${a.role.toUpperCase()}  ·  ${a.name.toUpperCase()}`, 56, 70);
      g.font = font(700, 38);
      g.fillStyle = "#FFFFFF";
      g.fillText(title, 56, 122);
      g.fillStyle = `rgba(${a.rgb},0.35)`;
      g.fillRect(56, 146, HW - 112, 2);
    };

    const drawAurora = (g: CanvasRenderingContext2D, a: Agent, p: number) => {
      header(g, a, "What the tickets say");
      const dp = easeInOut(seg(p, 0.05, 0.6));
      const cx = 250;
      const cy = 390;
      g.lineWidth = 42;
      g.strokeStyle = "rgba(255,255,255,0.1)";
      g.beginPath();
      g.arc(cx, cy, 140, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = a.css;
      g.beginPath();
      g.arc(cx, cy, 140, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.68 * dp);
      g.stroke();
      g.textAlign = "center";
      g.font = font(800, 64);
      g.fillStyle = "#FFFFFF";
      g.fillText(`${Math.round(68 * dp)}%`, cx, cy + 18);
      g.font = font(700, 16);
      g.fillStyle = "rgba(255,255,255,0.6)";
      g.fillText("REPEAT QUESTIONS", cx, cy + 52);
      g.textAlign = "left";
      const rows: [string, number][] = [
        ["Where is my order?", 31],
        ["Reset my password", 18],
        ["Refund status", 11],
        ["Change my address", 8],
      ];
      rows.forEach(([q, v], i) => {
        const k = easeOut(seg(p, 0.25 + i * 0.12, 0.5 + i * 0.12));
        if (k <= 0) return;
        const y = 236 + i * 84;
        g.globalAlpha = k;
        g.font = font(700, 22);
        g.fillStyle = a.css;
        g.fillText(String(i + 1), 470, y + 8);
        g.font = font(600, 24);
        g.fillStyle = "#FFFFFF";
        g.fillText(q, 506, y + 8);
        g.fillStyle = "rgba(255,255,255,0.1)";
        rr(g, 506, y + 26, 420, 12, 6);
        g.fill();
        g.fillStyle = a.css;
        rr(g, 506, y + 26, Math.max(12, 420 * (v / 31) * k), 12, 6);
        g.fill();
        g.font = font(700, 18);
        g.fillStyle = "rgba(255,255,255,0.7)";
        g.fillText(`${Math.round(v * k)}%`, 940, y + 38);
        g.globalAlpha = 1;
      });
      g.font = font(500, 20);
      g.fillStyle = "rgba(255,255,255,0.55)";
      g.globalAlpha = seg(p, 0.7, 0.9);
      g.fillText("12 questions make up most of the volume.", 470, 590);
      g.globalAlpha = 1;
    };

    const drawAtom = (g: CanvasRenderingContext2D, a: Agent, p: number, t: number) => {
      header(g, a, "The support flow");
      g.fillStyle = `rgba(${a.rgb},0.12)`;
      for (let x = 56; x < HW - 40; x += 32) for (let y = 176; y < HH - 30; y += 32) g.fillRect(x, y, 2, 2);
      const nodes: [string, number, number, number, boolean][] = [
        ["Ticket", 70, 250, 0, false],
        ["AI agent", 410, 250, 0.2, true],
        ["Answered", 750, 250, 0.4, false],
        ["Your team", 410, 470, 0.62, false],
      ];
      const nw = 210;
      const nh = 84;
      const link = (x1: number, y1: number, x2: number, y2: number, q: number, dashed: boolean) => {
        if (q <= 0) return;
        g.save();
        g.strokeStyle = a.css;
        g.globalAlpha = dashed ? 0.7 : 1;
        g.lineWidth = 4;
        if (dashed) g.setLineDash([10, 8]);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x1 + (x2 - x1) * q, y1 + (y2 - y1) * q);
        g.stroke();
        g.setLineDash([]);
        if (q >= 1) {
          const k = (t * 1.2) % 1;
          g.fillStyle = "#FFFFFF";
          g.shadowColor = a.css;
          g.shadowBlur = 18;
          g.beginPath();
          g.arc(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, 7, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
      };
      link(70 + nw, 292, 410, 292, seg(p, 0.12, 0.24), false);
      link(410 + nw, 292, 750, 292, seg(p, 0.32, 0.44), false);
      link(515, 334, 515, 470, seg(p, 0.55, 0.66), true);
      nodes.forEach(([name, x, y, at, ai], i) => {
        const raw = seg(p, at, at + 0.15);
        if (raw <= 0) return;
        const q = backOut(raw);
        g.save();
        g.translate(x + nw / 2, y + nh / 2);
        g.scale(q, q);
        g.translate(-(x + nw / 2), -(y + nh / 2));
        g.fillStyle = ai ? `rgba(${a.rgb},0.22)` : "rgba(4,20,30,0.7)";
        rr(g, x, y, nw, nh, 16);
        g.fill();
        g.strokeStyle = a.css;
        g.lineWidth = 3;
        if (i === 3) g.setLineDash([8, 6]);
        g.stroke();
        g.setLineDash([]);
        g.textAlign = "center";
        g.font = font(700, 28);
        g.fillStyle = ai ? a.css : "#FFFFFF";
        g.fillText(name, x + nw / 2, y + 53);
        g.textAlign = "left";
        g.restore();
      });
      g.globalAlpha = seg(p, 0.75, 0.9);
      g.font = font(500, 20);
      g.fillStyle = "rgba(255,255,255,0.6)";
      g.fillText("Edge cases go to a person.", 660, 520);
      g.globalAlpha = 1;
    };

    const tokenColor = (tok: string) => {
      if (/^["']/.test(tok)) return "#9FE6A0";
      if (/^(const|async|return|if|import|from)$/.test(tok)) return "#F58CFF";
      if (/^[0-9.]+$/.test(tok)) return "#FFD984";
      if (/^[A-Za-z_@]+$/.test(tok)) return "#E8E2F0";
      return "rgba(255,255,255,0.55)";
    };
    const drawCode = (g: CanvasRenderingContext2D, a: Agent, p: number, t: number, x0 = 56, y0 = 200, lh = 32, px = 20, maxLines = CODE.length) => {
      let budget = Math.floor(CODE_CHARS * clamp01(p));
      let cx = x0;
      let cy = y0;
      g.font = mono(px);
      CODE.slice(0, maxLines).forEach((line, i) => {
        const ly = y0 + i * lh;
        g.fillStyle = "rgba(255,255,255,0.25)";
        g.textAlign = "right";
        g.fillText(String(i + 1), x0 + 26, ly);
        g.textAlign = "left";
        if (budget <= 0) return;
        let lx = x0 + 46;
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
      });
      if (p > 0 && p < 1 && Math.floor(t * 4) % 2 === 0) {
        g.fillStyle = a.css;
        g.fillRect(cx + 2, cy - px * 0.85, 3, px);
      }
    };
    const drawNexa = (g: CanvasRenderingContext2D, a: Agent, p: number, t: number) => {
      header(g, a, "support-agent.ts");
      drawCode(g, a, seg(p, 0, 0.75), t, 56, 200, 31, 19);
      // the chat widget the code produces
      const w = easeOut(seg(p, 0.5, 0.75));
      if (w > 0) {
        const x = 660;
        const y = 190;
        g.globalAlpha = w;
        g.fillStyle = "rgba(20,6,30,0.7)";
        rr(g, x, y, 310, 390, 20);
        g.fill();
        g.strokeStyle = a.css;
        g.lineWidth = 2;
        g.stroke();
        g.font = font(700, 18);
        g.fillStyle = "#FFFFFF";
        g.fillText("Support assistant", x + 22, y + 38);
        const b = (i: number, text: string, mine: boolean, by: number) => {
          const k = easeOut(seg(p, 0.6 + i * 0.08, 0.7 + i * 0.08));
          if (k <= 0) return;
          g.globalAlpha = w * k;
          g.font = font(500, 16);
          const bw = g.measureText(text).width + 28;
          const bx = mine ? x + 310 - bw - 16 : x + 16;
          g.fillStyle = mine ? "rgba(255,255,255,0.14)" : `rgba(${a.rgb},0.4)`;
          rr(g, bx, by, bw, 38, 14);
          g.fill();
          g.fillStyle = "#FFFFFF";
          g.fillText(text, bx + 14, by + 25);
        };
        b(0, "Where is my order?", true, y + 70);
        b(1, "It ships today. Here's the link.", false, y + 122);
        b(2, "That was fast, thanks!", true, y + 174);
        g.globalAlpha = w * seg(p, 0.85, 0.95);
        g.font = font(600, 13);
        g.fillStyle = "rgba(255,255,255,0.5)";
        g.fillText("Powered by Exilence", x + 92, y + 368);
        g.globalAlpha = 1;
      }
    };

    const check = (g: CanvasRenderingContext2D, x: number, y: number, r: number, k: number, fill = "#3DDC97") => {
      if (k <= 0) return;
      g.save();
      g.translate(x, y);
      g.scale(k, k);
      g.fillStyle = fill;
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#04140C";
      g.lineWidth = r * 0.2;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(-r * 0.42, 0);
      g.lineTo(-r * 0.1, r * 0.32);
      g.lineTo(r * 0.45, -r * 0.32);
      g.stroke();
      g.restore();
    };

    const drawSage = (g: CanvasRenderingContext2D, a: Agent, p: number, t: number) => {
      header(g, a, "Support assistant v1.0");
      ["Chat", "Email", "Handoff"].forEach((name, i) => {
        const k = seg(p, 0.08 + i * 0.18, 0.3 + i * 0.18);
        const x = 56 + i * 312;
        const y = 196;
        const live = k >= 1;
        g.fillStyle = live ? "rgba(61,220,151,0.14)" : "rgba(30,14,50,0.6)";
        rr(g, x, y, 288, 280, 20);
        g.fill();
        g.strokeStyle = live ? "#3DDC97" : a.css;
        g.lineWidth = 2.5;
        g.stroke();
        g.textAlign = "center";
        g.font = font(700, 30);
        g.fillStyle = "#FFFFFF";
        g.fillText(name, x + 144, y + 64);
        if (live) {
          check(g, x + 144, y + 156, 46, backOut(seg(p, 0.3 + i * 0.18, 0.42 + i * 0.18)));
          g.font = font(800, 16);
          g.fillStyle = "#3DDC97";
          g.fillText("LIVE", x + 144, y + 246);
        } else {
          // deploy progress ring
          g.lineWidth = 8;
          g.strokeStyle = "rgba(255,255,255,0.12)";
          g.beginPath();
          g.arc(x + 144, y + 156, 40, 0, Math.PI * 2);
          g.stroke();
          g.strokeStyle = a.css;
          g.beginPath();
          g.arc(x + 144, y + 156, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k);
          g.stroke();
          g.font = font(700, 15);
          g.fillStyle = "rgba(255,255,255,0.5)";
          g.fillText("DEPLOYING", x + 144, y + 246);
        }
        g.textAlign = "left";
      });
      const live = seg(p, 0.75, 0.85);
      if (live > 0) {
        const pulse = 0.6 + 0.4 * Math.sin(t * 6);
        g.globalAlpha = live;
        g.save();
        g.shadowColor = "#3DDC97";
        g.shadowBlur = 26 * pulse;
        g.fillStyle = "#3DDC97";
        rr(g, HW - 186, 84, 130, 48, 24);
        g.fill();
        g.restore();
        g.font = font(800, 20);
        g.fillStyle = "#04140C";
        g.fillText("● LIVE", HW - 162, 116);
        g.font = font(500, 20);
        g.fillStyle = "rgba(255,255,255,0.6)";
        g.fillText("Edge cases go straight to your team.", 56, 540);
        g.globalAlpha = 1;
      }
    };

    const drawLumi = (g: CanvasRenderingContext2D, a: Agent, p: number) => {
      header(g, a, "Testing on real tickets");
      const k = easeInOut(seg(p, 0.05, 0.8));
      const n = Math.round(1000 * k);
      g.font = font(800, 76);
      g.fillStyle = "#FFFFFF";
      g.fillText(n.toLocaleString("en-US"), 56, 262);
      const nw = g.measureText(n.toLocaleString("en-US")).width;
      g.font = font(700, 30);
      g.fillStyle = "rgba(255,255,255,0.5)";
      g.fillText(" / 1,000 passed", 56 + nw, 262);
      g.fillStyle = "rgba(255,255,255,0.1)";
      rr(g, 56, 296, HW - 112, 18, 9);
      g.fill();
      const c1 = new THREE.Color(a.color).lerp(new THREE.Color(0x3ddc97), k);
      g.fillStyle = `#${c1.getHexString()}`;
      if (k > 0) {
        rr(g, 56, 296, Math.max(18, (HW - 112) * k), 18, 9);
        g.fill();
      }
      ["Answers match the help centre", "Edge cases go to a person", "Replies in under 5 seconds"].forEach((row, i) => {
        const q = seg(p, 0.3 + i * 0.17, 0.42 + i * 0.17);
        const y = 384 + i * 70;
        g.globalAlpha = 0.35 + 0.65 * Math.min(1, q * 2);
        g.fillStyle = "rgba(255,255,255,0.05)";
        rr(g, 56, y - 30, HW - 112, 56, 14);
        g.fill();
        check(g, 96, y - 2, 18, backOut(q));
        if (q <= 0) {
          g.strokeStyle = "rgba(255,255,255,0.3)";
          g.lineWidth = 2;
          g.beginPath();
          g.arc(96, y - 2, 16, 0, Math.PI * 2);
          g.stroke();
        }
        g.font = font(600, 24);
        g.fillStyle = "#FFFFFF";
        g.fillText(row, 134, y + 7);
        g.globalAlpha = 1;
      });
      if (n >= 1000) {
        g.font = font(800, 20);
        g.fillStyle = "#3DDC97";
        g.textAlign = "right";
        g.fillText("✓ ALL PASSED", HW - 56, 262);
        g.textAlign = "left";
      }
    };

    const DRAW = [
      (g: CanvasRenderingContext2D, a: Agent, p: number) => drawAurora(g, a, p),
      drawAtom,
      drawNexa,
      drawSage,
      (g: CanvasRenderingContext2D, a: Agent, p: number) => drawLumi(g, a, p),
    ];
    const paintHolo = (h: Holo, key: string, draw: (g: CanvasRenderingContext2D) => void) => {
      if (!h.g || key === h.lastKey) return;
      h.lastKey = key;
      const g = h.g;
      g.setTransform(holoScale, 0, 0, holoScale, 0, 0);
      g.clearRect(0, 0, HW, HH);
      g.globalAlpha = 1;
      draw(g);
      h.tex.needsUpdate = true;
    };

    // ---------- the five worlds ----------
    const planeGeo = keep(new THREE.PlaneGeometry(1, 1));
    planeGeo.translate(0, 0.5, 0); // origin at the bottom edge

    const makeAgentMesh = (a: Agent) => {
      const u = {
        map: { value: null as THREE.Texture | null },
        reveal: { value: 0 },
        bright: { value: 1 },
        opacity: { value: 1 },
        time: { value: 0 },
        tint: { value: glow(a.color, 1.2) },
      };
      const mat = keep(new THREE.ShaderMaterial({ uniforms: u, vertexShader: AGENT_VERT, fragmentShader: AGENT_FRAG, transparent: true }));
      const mesh = new THREE.Mesh(planeGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      return { mesh, u };
    };
    const agentTex: (THREE.Texture | null)[] = AGENTS.map(() => null);

    type Stream = { sprites: THREE.Sprite[]; mat: THREE.SpriteMaterial };
    type World = {
      group: THREE.Group;
      cloudMat: THREE.PointsMaterial;
      body: ReturnType<typeof makeAgentMesh>;
      footMat: THREE.MeshBasicMaterial;
      foot: THREE.Mesh;
      holo: Holo;
      streams: Stream[];
      anim: (t: number, local: number, fade: number) => void;
    };

    const worlds: World[] = AGENTS.map((a, i) => {
      const C = CENTERS[i];
      const group = new THREE.Group();
      group.position.copy(C);
      scene.add(group);

      // particle nebula around the world
      const n = Math.round(520 * scale);
      const pos = new Float32Array(n * 3);
      for (let k = 0; k < n; k += 1) {
        const v = new THREE.Vector3(r1() - 0.5, (r1() - 0.5) * 0.7, r1() - 0.5).normalize().multiplyScalar(3.5 + Math.pow(r1(), 0.8) * 11);
        pos.set([v.x, v.y, v.z - 3], k * 3);
      }
      const geo = keep(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const cloudMat = pointsMat(glow(a.color, 1.3), 0.1);
      cloudMat.opacity = 0;
      const cloud = new THREE.Points(geo, cloudMat);
      group.add(cloud);
      addCloud(C.clone().add(new THREE.Vector3(-6, 3, -12)), a.rgb, 22, 0.16);
      addCloud(C.clone().add(new THREE.Vector3(7, -3, -15)), a.rgb, 26, 0.12);

      const body = makeAgentMesh(a);
      new THREE.TextureLoader().load(artUrl(a.id), (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        keep(tex);
        body.u.map.value = tex;
        agentTex[i] = tex;
      });
      const footMat = additive({ map: radialTex(a.rgb, 0.9), opacity: 0 });
      const foot = new THREE.Mesh(keep(new THREE.PlaneGeometry(3.2, 3.2)), footMat);
      foot.rotation.x = -Math.PI / 2;
      scene.add(foot);

      const holo = makeHolo(a.color);

      // particle streams from the agent's hands to the hologram
      const streams: Stream[] = a.hands.map(() => {
        const mat = spriteMat(glow(a.color, 2), dotTex);
        const sprites = Array.from({ length: a.hands.length > 1 ? 22 : 36 }, () => {
          const s = new THREE.Sprite(mat);
          scene.add(s);
          return s;
        });
        return { sprites, mat };
      });

      // the world's own motif
      let anim: World["anim"] = () => undefined;
      if (a.id === "aurora") {
        // rising data columns and floating data points
        const barGeo = keep(new THREE.BoxGeometry(0.16, 1, 0.16));
        const bars = Array.from({ length: 26 }, (_, k) => {
          const m = additive({ color: glow(a.color, 1.4), opacity: 0 });
          const bar = new THREE.Mesh(barGeo, m);
          const ang = Math.PI + (k / 25 - 0.5) * 2.6;
          const rad = 7.5 + (k % 3) * 1.5;
          bar.position.set(Math.sin(ang) * rad, 0, Math.cos(ang) * rad - 2);
          group.add(bar);
          return { bar, m, k };
        });
        const ringMat = additive({ color: glow(a.color, 1.6), opacity: 0, side: THREE.DoubleSide });
        const rings = [0, 1, 2].map((k) => {
          const ring = new THREE.Mesh(keep(new THREE.TorusGeometry(3.2 + k * 1.6, 0.01, 6, 160)), ringMat);
          ring.rotation.x = Math.PI / 2 + 0.25 * (k - 1);
          ring.position.set(0, -0.6, -2);
          group.add(ring);
          return ring;
        });
        anim = (t, local, fade) => {
          bars.forEach(({ bar, m, k }) => {
            const grow = easeOut(seg(local, 0.2 + k * 0.02, 1.2 + k * 0.02));
            const hgt = 0.3 + grow * (1.2 + 2.4 * (0.5 + 0.5 * Math.sin(t * 1.6 + k * 0.9)));
            bar.scale.y = hgt;
            bar.position.y = -1.6 + hgt / 2;
            m.opacity = 0.4 * fade * grow;
          });
          rings.forEach((ring, k) => (ring.rotation.z = t * (0.2 + k * 0.08)));
          ringMat.opacity = 0.5 * fade;
        };
      } else if (a.id === "atom") {
        // floating crystals: wireframe octahedra with a faint core
        const crystals = Array.from({ length: 18 }, (_, k) => {
          const size = 0.35 + r1() * 0.9;
          const g0 = keep(new THREE.OctahedronGeometry(size, 0));
          const edges = keep(new THREE.EdgesGeometry(g0));
          const lm = keep(new THREE.LineBasicMaterial({ color: glow(a.color, 1.8), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
          const line = new THREE.LineSegments(edges, lm);
          const core = new THREE.Mesh(g0, additive({ color: glow(a.color, 0.5), opacity: 0 }));
          const holder = new THREE.Group();
          holder.add(line, core);
          const ang = r1() * Math.PI * 2;
          const rad = 4 + r1() * 6;
          holder.position.set(Math.cos(ang) * rad, (r1() - 0.5) * 6, Math.sin(ang) * rad * 0.6 - 3);
          holder.scale.y = 1.6;
          group.add(holder);
          return { holder, lm, core: core.material as THREE.MeshBasicMaterial, k, spin: 0.3 + r1() * 0.6 };
        });
        anim = (t, local, fade) => {
          crystals.forEach(({ holder, lm, core, k, spin }) => {
            const on = easeOut(seg(local, 0.1 + k * 0.04, 0.8 + k * 0.04));
            holder.rotation.y = t * spin + k;
            holder.position.y += Math.sin(t * 0.8 + k) * 0.002;
            lm.opacity = 0.9 * fade * on;
            core.opacity = 0.12 * fade * on;
          });
        };
      } else if (a.id === "nexa") {
        // small code screens spiralling around her
        const panels = Array.from({ length: 7 }, (_, k) => {
          const h = makeHolo(a.color, 512, 320);
          paintHolo(h, "static", (g) => {
            g.setTransform(holoScale * 0.5, 0, 0, holoScale * 0.5, 0, 0);
            g.font = mono(30);
            for (let l = 0; l < 9; l += 1) {
              const line = CODE[(l + k * 3) % CODE.length];
              g.fillStyle = l % 3 === 0 ? "#F58CFF" : "rgba(255,255,255,0.8)";
              g.fillText(line.slice(0, 34), 40, 70 + l * 62);
            }
          });
          return h;
        });
        anim = (t, local, fade) => {
          const ag = L.worlds[i].agent;
          panels.forEach((h, k) => {
            const on = easeOut(seg(local, 0.3 + k * 0.08, 0.9 + k * 0.08));
            const ang = (k / panels.length) * Math.PI * 2 + t * 0.55;
            const rad = (portrait ? 1.7 : 2.6) * (0.6 + 0.4 * on);
            h.mesh.visible = fade > 0.01 && on > 0;
            h.mesh.position.set(ag.x + Math.cos(ang) * rad, ag.y + 0.4 + (k / panels.length) * 2.4 + 0.15 * Math.sin(t * 1.3 + k), ag.z + Math.sin(ang) * rad);
            h.mesh.rotation.set(0, Math.atan2(Math.cos(ang), Math.sin(ang)), 0);
            h.mesh.scale.set(1.05, 0.66, 1);
            h.u.reveal.value = on;
            h.u.opacity.value = fade * 0.85;
            h.u.time.value = t + k;
          });
        };
      } else if (a.id === "sage") {
        // launch ripples and rising sparks
        const rippleGeo = keep(new THREE.RingGeometry(0.97, 1, 128));
        const ripples = Array.from({ length: 4 }, () => {
          const m = additive({ color: glow(a.color, 1.8), opacity: 0, side: THREE.DoubleSide });
          const ring = new THREE.Mesh(rippleGeo, m);
          ring.position.set(0, 0.2, -2.5);
          group.add(ring);
          return { ring, m };
        });
        const floorRipples = Array.from({ length: 3 }, () => {
          const m = additive({ color: glow(a.color, 1.4), opacity: 0, side: THREE.DoubleSide });
          const ring = new THREE.Mesh(rippleGeo, m);
          ring.rotation.x = -Math.PI / 2;
          group.add(ring);
          return { ring, m };
        });
        const sparkN = Math.round(220 * scale);
        const sparkPos = new Float32Array(sparkN * 3);
        const sparkSeed = Array.from({ length: sparkN }, () => [(r1() - 0.5) * 16, r1() * 9, (r1() - 0.5) * 8 - 3, 0.8 + r1() * 1.6]);
        const sparkGeo = keep(new THREE.BufferGeometry());
        sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
        const sparkMat = pointsMat(glow(a.color, 1.8), 0.09);
        const sparks = new THREE.Points(sparkGeo, sparkMat);
        group.add(sparks);
        anim = (t, local, fade) => {
          const go = seg(local, 0.9, 1.3);
          ripples.forEach(({ ring, m }, k) => {
            const ph = ((t * 0.7 + k / ripples.length) % 1) * go;
            ring.scale.setScalar(0.5 + ph * 11);
            m.opacity = go > 0 ? 0.7 * (1 - ph) * fade : 0;
          });
          const ag = L.worlds[i].agent;
          floorRipples.forEach(({ ring, m }, k) => {
            const ph = ((t * 0.55 + k / floorRipples.length) % 1) * go;
            ring.position.set(ag.x - C.x, ag.y - C.y + 0.02, ag.z - C.z);
            ring.scale.setScalar(0.5 + ph * 7);
            m.opacity = go > 0 ? 0.6 * (1 - ph) * fade : 0;
          });
          sparkSeed.forEach(([x, y, z, v], k) => {
            sparkPos[k * 3] = x;
            sparkPos[k * 3 + 1] = -3 + ((y + t * v) % 9);
            sparkPos[k * 3 + 2] = z;
          });
          (sparkGeo.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
          sparkMat.opacity = fade;
        };
      } else {
        // test grid floor and wall, with verification checks cascading down
        const gridFloor = new THREE.GridHelper(36, 48, glow(a.color, 1.3), glow(a.color, 0.6));
        const gm = gridFloor.material as THREE.Material;
        gm.transparent = true;
        gm.depthWrite = false;
        gm.opacity = 0;
        keep(gridFloor.geometry);
        keep(gm);
        group.add(gridFloor);
        const gridWall = new THREE.GridHelper(36, 48, glow(a.color, 1.0), glow(a.color, 0.45));
        const wm = gridWall.material as THREE.Material;
        wm.transparent = true;
        wm.depthWrite = false;
        wm.opacity = 0;
        keep(gridWall.geometry);
        keep(wm);
        gridWall.rotation.x = Math.PI / 2;
        gridWall.position.set(0, 0, -7);
        group.add(gridWall);
        const checkTex = canvasTex(128, 128, (g) => check(g, 64, 64, 54, 1, "#3DDC97"));
        const checks = Array.from({ length: 16 }, (_, k) => {
          const m = keep(new THREE.SpriteMaterial({ map: checkTex, transparent: true, depthWrite: false, opacity: 0 }));
          const s = new THREE.Sprite(m);
          s.scale.setScalar(0.42);
          group.add(s);
          return { s, m, x: -7 + (k % 8) * 2 + (k > 7 ? 1 : 0), z: -5.5 + (k > 7 ? 1.2 : 0), o: r1() };
        });
        anim = (t, local, fade) => {
          gridFloor.position.y = L.floorY - C.y;
          gm.opacity = 0.42 * fade;
          wm.opacity = 0.22 * fade;
          const go = seg(local, 0.8, 1.2);
          checks.forEach(({ s, m, x, z, o }) => {
            const ph = (t * 0.45 + o) % 1;
            s.position.set(x, 4.5 - ph * 7, z);
            m.opacity = go * fade * Math.sin(ph * Math.PI);
          });
        };
      }

      return { group, cloudMat, body, footMat, foot, holo, streams, anim };
    });

    // ---------- the product (what everything converges into) ----------
    const product = new THREE.Group();
    product.position.copy(F);
    scene.add(product);
    const slabMat = keep(new THREE.MeshStandardMaterial({ color: 0x0d1724, roughness: 0.25, metalness: 0.8, transparent: true, opacity: 1 }));
    const slab = new THREE.Mesh(keep(new RoundedBoxGeometry(3.7, 2.42, 0.16, 5, 0.12)), slabMat);
    product.add(slab);
    const PW = 1200;
    const PH = 780;
    const prodCanvas = document.createElement("canvas");
    prodCanvas.width = Math.round(PW * holoScale);
    prodCanvas.height = Math.round(PH * holoScale);
    const pgc = prodCanvas.getContext("2d");
    const prodTex = keep(new THREE.CanvasTexture(prodCanvas));
    prodTex.colorSpace = THREE.SRGBColorSpace;
    prodTex.anisotropy = 4;
    const prodScreenMat = keep(new THREE.MeshBasicMaterial({ map: prodTex, transparent: true }));
    const prodScreen = new THREE.Mesh(keep(new THREE.PlaneGeometry(3.52, 2.29)), prodScreenMat);
    prodScreen.position.z = 0.085;
    product.add(prodScreen);
    const prodHaloMat = spriteMat(new THREE.Color(0.45, 0.9, 0.85), whiteGlow);
    const prodHalo = new THREE.Sprite(prodHaloMat);
    prodHalo.position.z = -0.4;
    prodHalo.scale.set(9, 7, 1);
    product.add(prodHalo);
    const orbitRings = AGENTS.map((a, k) => {
      const m = additive({ color: glow(a.color, 2.2), opacity: 0, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(keep(new THREE.TorusGeometry(2.6 + k * 0.22, 0.014, 6, 200)), m);
      ring.rotation.set(Math.PI / 2 + (k - 2) * 0.32, (k - 2) * 0.2, 0);
      product.add(ring);
      const bead = new THREE.Sprite(spriteMat(glow(a.color, 2.4)));
      bead.scale.setScalar(0.35);
      ring.add(bead);
      return { ring, m, bead, k };
    });
    let prodKey = "";
    const drawProduct = (t: number) => {
      if (!pgc) return;
      const p = seg(t, T.burst + 0.3, T.push - 0.1);
      const key = String(Math.round(p * 60));
      if (key === prodKey) return;
      prodKey = key;
      const g = pgc;
      g.setTransform(holoScale, 0, 0, holoScale, 0, 0);
      g.fillStyle = "#0B1622";
      g.fillRect(0, 0, PW, PH);
      const grd = g.createRadialGradient(PW / 2, PH / 2, 40, PW / 2, PH / 2, PW * 0.7);
      grd.addColorStop(0, "rgba(61,220,151,0.10)");
      grd.addColorStop(1, "rgba(0,0,0,0.3)");
      g.fillStyle = grd;
      g.fillRect(0, 0, PW, PH);
      g.fillStyle = "rgba(255,255,255,0.04)";
      g.fillRect(0, 0, PW, 70);
      ["#FF6B6B", "#FFD984", "#3DDC97"].forEach((c, i) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(34 + i * 24, 35, 7, 0, Math.PI * 2);
        g.fill();
      });
      g.font = font(700, 22);
      g.fillStyle = "#FFFFFF";
      g.fillText("Exilence  ·  Support assistant", 120, 43);
      g.fillStyle = "#3DDC97";
      rr(g, PW - 150, 17, 116, 38, 19);
      g.fill();
      g.font = font(800, 17);
      g.fillStyle = "#04140C";
      g.fillText("● LIVE", PW - 128, 42);
      g.textAlign = "center";
      g.font = font(800, 84);
      const head = "60% less manual work";
      const n = Math.floor(head.length * easeOut(seg(p, 0, 0.35)));
      const shown = head.slice(0, n);
      const fullW = g.measureText(head).width;
      g.textAlign = "left";
      g.save();
      g.shadowColor = "#3DDC97";
      g.shadowBlur = 30;
      g.fillStyle = "#3DDC97";
      g.fillText(shown.slice(0, 3), PW / 2 - fullW / 2, 250);
      g.fillStyle = "#FFFFFF";
      g.fillText(shown.slice(3), PW / 2 - fullW / 2 + g.measureText("60%").width, 250);
      g.restore();
      const bars: [string, number, number, string][] = [
        ["Before", 500, 1, "rgba(255,255,255,0.35)"],
        ["After", 200, 0.4, "#3DDC97"],
      ];
      bars.forEach(([name, v, w, c], i) => {
        const q = easeInOut(seg(p, 0.3 + i * 0.12, 0.7 + i * 0.12));
        const y = 360 + i * 96;
        g.font = font(600, 24);
        g.fillStyle = "rgba(255,255,255,0.75)";
        g.fillText(name, 150, y + 28);
        g.fillStyle = "rgba(255,255,255,0.07)";
        rr(g, 280, y, 620, 38, 19);
        g.fill();
        if (q > 0) {
          g.fillStyle = c;
          rr(g, 280, y, Math.max(38, 620 * w * q), 38, 19);
          g.fill();
        }
        g.font = font(700, 24);
        g.fillStyle = i ? "#3DDC97" : "rgba(255,255,255,0.75)";
        g.fillText(`${Math.round(v * q)} / day`, 925, y + 28);
      });
      g.textAlign = "center";
      g.font = font(500, 19);
      g.fillStyle = "rgba(255,255,255,0.42)";
      g.fillText("Tickets handled by people each day. Illustrative example.", PW / 2, 640);
      // the five agents' marks along the bottom
      AGENTS.forEach((a, i) => {
        const x = PW / 2 + (i - 2) * 150;
        g.fillStyle = a.css;
        g.beginPath();
        g.arc(x - 44, 712, 7, 0, Math.PI * 2);
        g.fill();
        g.font = font(600, 18);
        g.fillStyle = "rgba(255,255,255,0.7)";
        g.textAlign = "left";
        g.fillText(a.name, x - 30, 718);
      });
      g.textAlign = "left";
      g.fillStyle = "rgba(255,255,255,0.015)";
      for (let y = 0; y < PH; y += 4) g.fillRect(0, y, PW, 1);
      prodTex.needsUpdate = true;
    };

    // collision: flash, shockwave, burst of particles
    const coreMat = spriteMat(new THREE.Color(0.9, 1.3, 1.3));
    const core = new THREE.Sprite(coreMat);
    core.position.copy(F);
    scene.add(core);
    const burstFlashMat = spriteMat(new THREE.Color(1.6, 1.6, 1.6));
    const burstFlash = new THREE.Sprite(burstFlashMat);
    burstFlash.position.copy(F);
    scene.add(burstFlash);
    const shockMat = additive({ color: glow(0xbff6ff, 2), opacity: 0, side: THREE.DoubleSide });
    const shock = new THREE.Mesh(keep(new THREE.RingGeometry(0.94, 1, 160)), shockMat);
    shock.position.copy(F);
    scene.add(shock);
    const burstN = Math.round(420 * scale);
    const burstDir = new Float32Array(burstN * 3);
    const burstPos = new Float32Array(burstN * 3);
    const burstCol = new Float32Array(burstN * 3);
    for (let i = 0; i < burstN; i += 1) {
      const v = new THREE.Vector3(r1() - 0.5, (r1() - 0.5) * 0.8, r1() - 0.5).normalize().multiplyScalar(3 + r1() * 9);
      burstDir.set([v.x, v.y, v.z], i * 3);
      tint.set(AGENTS[i % 5].color).multiplyScalar(1.7);
      burstCol.set([tint.r, tint.g, tint.b], i * 3);
    }
    const burstGeo = keep(new THREE.BufferGeometry());
    burstGeo.setAttribute("position", new THREE.BufferAttribute(burstPos, 3));
    burstGeo.setAttribute("color", new THREE.BufferAttribute(burstCol, 3));
    const burstMat = pointsMat(0xffffff, 0.14, true);
    const burst = new THREE.Points(burstGeo, burstMat);
    burst.frustumCulled = false;
    scene.add(burst);

    // the team around the product
    const team = AGENTS.map((a) => makeAgentMesh(a));
    const teamFloorMat = additive({ map: radialTex("120,220,230", 0.55), opacity: 0 });
    const teamFloor = new THREE.Mesh(keep(new THREE.PlaneGeometry(14, 14)), teamFloorMat);
    teamFloor.rotation.x = -Math.PI / 2;
    scene.add(teamFloor);

    // ---------- layout that depends on the viewport ----------
    let portrait = window.innerWidth / window.innerHeight < 0.9;
    type WorldLayout = { agent: THREE.Vector3; agentH: number; screen: THREE.Vector3; sw: number; sh: number; rotY: number; look: THREE.Vector3; hold: THREE.Vector3; holdEnd: THREE.Vector3; pass: THREE.Vector3 };
    const makeLayout = () => {
      const aspect = window.innerWidth / window.innerHeight;
      const tan = Math.tan(THREE.MathUtils.degToRad(22.5));
      const w: WorldLayout[] = AGENTS.map((a, i) => {
        const C = CENTERS[i];
        const s = a.side;
        let agent: THREE.Vector3;
        let agentH: number;
        let screen: THREE.Vector3;
        let sw: number;
        let rotY: number;
        let needW: number;
        let needH: number;
        if (!portrait) {
          if (s === 0) {
            agent = new THREE.Vector3(C.x, C.y - 1.55, C.z + 0.8);
            agentH = 2.6;
            screen = new THREE.Vector3(C.x, C.y + 1.55, C.z - 1.8);
            sw = 3.9;
            rotY = 0;
          } else {
            agent = new THREE.Vector3(C.x + s * 1.8, C.y - 1.55, C.z + 0.4);
            agentH = 2.9;
            screen = new THREE.Vector3(C.x - s * 1.05, C.y + 0.35, C.z - 0.8);
            sw = 3.8;
            rotY = s * 0.32;
          }
          needW = 8.4;
          needH = 5.4;
        } else {
          agent = new THREE.Vector3(C.x + s * 0.75, C.y - 2.45, C.z + 0.9);
          agentH = 2.5;
          screen = new THREE.Vector3(C.x - s * 0.2, C.y + 0.95, C.z - 0.9);
          sw = 2.9;
          rotY = s * 0.16;
          needW = 3.5;
          needH = 6.0;
        }
        // in landscape, frame a little to the left so the hologram clears the steps list
        const look = new THREE.Vector3(C.x + (portrait ? 0 : -0.55), C.y + (portrait ? -0.25 : 0.1), C.z - 0.4);
        const d = Math.max(needW / 2 / tan / aspect, needH / 2 / tan);
        const hold = look.clone().add(new THREE.Vector3(portrait ? 0 : s === -1 ? -1.1 : s === 1 ? 0.15 : 0, 0.45, d));
        const holdEnd = hold.clone().add(new THREE.Vector3(s * 0.25, -0.1, -1.0));
        const n = new THREE.Vector3(Math.sin(rotY), 0, Math.cos(rotY));
        const pass = screen.clone().addScaledVector(n, -0.4);
        return { agent, agentH, screen, sw, sh: sw * 0.625, rotY, look, hold, holdEnd, pass };
      });
      const floorY = w[4].agent.y;
      const orbitR = portrait ? 15 : 10.5;
      return { worlds: w, floorY, orbitR };
    };
    let L = makeLayout();

    // camera path: keyframes (time, position, look target, easing into this key)
    type Ease = "io" | "in" | "out" | "lin";
    type Key = { t: number; pos: THREE.Vector3; look: THREE.Vector3; ease: Ease };
    const ORBIT_START = -0.75;
    const ORBIT_END = 0.5;
    const orbitPos = (ang: number, out: THREE.Vector3) => out.set(F.x + Math.sin(ang) * L.orbitR, F.y + 1.4, F.z + Math.cos(ang) * L.orbitR);
    let keys: Key[] = [];
    let posCurve: THREE.CatmullRomCurve3;
    let lookCurve: THREE.CatmullRomCurve3;
    const buildPath = () => {
      keys = [
        { t: 0, pos: new THREE.Vector3(0, 0.8, 16), look: ORB.clone(), ease: "lin" },
        { t: 2.3, pos: new THREE.Vector3(0, 0.4, -4.5), look: ORB.clone(), ease: "out" },
      ];
      L.worlds.forEach((w, i) => {
        const s = WORLD_START[i];
        keys.push({ t: s + 0.75, pos: w.hold.clone(), look: w.look.clone(), ease: i === 0 ? "io" : "out" });
        keys.push({ t: s + 2.15, pos: w.holdEnd.clone(), look: w.look.clone().lerp(w.screen, 0.5), ease: "lin" });
        keys.push({ t: s + WORLD_LEN - 0.05, pos: w.pass.clone(), look: w.screen.clone().add(new THREE.Vector3(0, 0, -6)), ease: "in" });
      });
      keys.push({ t: T.burst - 0.25, pos: orbitPos(ORBIT_START, new THREE.Vector3()), look: F.clone(), ease: "out" });
      posCurve = new THREE.CatmullRomCurve3(keys.map((k) => k.pos), false, "centripetal");
      lookCurve = new THREE.CatmullRomCurve3(keys.map((k) => k.look), false, "centripetal");
    };
    buildPath();
    const easeFn = (e: Ease, x: number) => (e === "io" ? easeInOut(x) : e === "in" ? easeIn(x) : e === "out" ? easeOut(x) : x);
    const camPos = new THREE.Vector3();
    const lookAt = new THREE.Vector3();
    const tmpA = new THREE.Vector3();
    const tmpB = new THREE.Vector3();
    const camRight = new THREE.Vector3();
    const handPt = new THREE.Vector3();
    const placeCamera = (t: number) => {
      const lastKey = keys[keys.length - 1];
      if (t < lastKey.t) {
        let k = 0;
        while (k < keys.length - 2 && t >= keys[k + 1].t) k += 1;
        const a = keys[k];
        const b = keys[k + 1];
        const f = easeFn(b.ease, seg(t, a.t, b.t));
        const u = (k + f) / (keys.length - 1);
        posCurve.getPoint(u, camPos);
        lookCurve.getPoint(u, lookAt);
      } else {
        const o = easeInOut(seg(t, lastKey.t, T.push));
        orbitPos(mix(ORBIT_START, ORBIT_END, o), camPos);
        lookAt.copy(F).y -= 0.1;
        const push = easeIn(seg(t, T.push, T.end));
        if (push > 0) {
          camPos.lerp(tmpA.set(F.x, F.y + 0.55, F.z - 1.5), push);
          lookAt.lerp(tmpB.set(F.x, F.y + 0.55, F.z - 10), push);
        }
      }
    };

    // ---------- HUD ----------
    const stepEls = Array.from(stepsEl.querySelectorAll<HTMLLIElement>("li"));
    const stepFills = stepEls.map((li) => li.querySelector("b"));
    const stepState: string[] = stepEls.map(() => "");
    const stepFill: number[] = stepEls.map(() => -1);
    let capIdx = -2;
    let typed = -1;
    const captionAt = (t: number) => {
      if (t >= T.conv) return { idx: 5, start: T.conv, line: RESULT_LINE, who: "Exilence", role: "Result", agent: null as Agent | null, color: "#3DDC97" };
      for (let i = 4; i >= 0; i -= 1) if (t >= WORLD_START[i]) return { idx: i, start: WORLD_START[i], line: AGENTS[i].line, who: AGENTS[i].name, role: AGENTS[i].role, agent: AGENTS[i], color: AGENTS[i].css };
      return { idx: -1, start: 0.2, line: BRIEF_LINE, who: "Client brief", role: "Support", agent: null as Agent | null, color: "#FF7A7A" };
    };
    const updateHud = (t: number) => {
      STEPS.forEach((s, i) => {
        const state = t >= s.end ? "is-done" : t >= s.start ? "is-active" : "";
        if (state !== stepState[i]) {
          stepState[i] = state;
          stepEls[i].className = `cvi-step ${state}`;
        }
        const f = Math.round(seg(t, s.start, s.end - 0.05) * 100) / 100;
        const fill = stepFills[i];
        if (f !== stepFill[i] && fill) {
          stepFill[i] = f;
          (fill as HTMLElement).style.transform = `scaleX(${f})`;
        }
      });
      const cap = captionAt(t);
      if (cap.idx !== capIdx) {
        capIdx = cap.idx;
        typed = -1;
        captionEl.style.setProperty("--c", cap.color);
        kickerEl.style.setProperty("--c", cap.color);
        whoEl.textContent = cap.who;
        roleEl.textContent = cap.role;
        if (cap.agent) {
          avatarEl.src = artUrl(cap.agent.id);
          avatarEl.className = "";
        } else {
          avatarEl.src = "/brand/exilence-mark.webp";
          avatarEl.className = "is-mark";
        }
      }
      const n = Math.min(cap.line.length, Math.max(0, Math.floor((t - cap.start - 0.15) * TYPE_SPEED)));
      if (n !== typed) {
        typed = n;
        lineEl.textContent = cap.line.slice(0, n);
      }
    };

    // ---------- per-frame update (a pure function of time) ----------
    const update = (t: number) => {
      placeCamera(t);
      camera.position.copy(camPos);
      camera.lookAt(lookAt);
      // warp: widen the lens as the camera dives through each hologram
      let warp = 0;
      let warpColor = "";
      WORLD_START.forEach((s, i) => {
        const b = bell(t, s + WORLD_LEN - 0.05, 0.28);
        if (b > warp) {
          warp = b;
          warpColor = AGENTS[Math.min(4, i + 1)].rgb;
        }
      });
      const bWarp = bell(t, 2.75, 0.3);
      if (bWarp > warp) {
        warp = bWarp;
        warpColor = AGENTS[0].rgb;
      }
      const push = easeIn(seg(t, T.push, T.end));
      camera.fov = 45 + 20 * warp + 30 * push;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      camRight.setFromMatrixColumn(camera.matrixWorld, 0);
      camRight.y = 0;
      camRight.normalize();
      flashEl.style.opacity = String(0.32 * warp + 0.5 * bell(t, T.burst, 0.12));
      flashEl.style.background = bell(t, T.burst, 0.12) > warp ? "radial-gradient(circle at 50% 50%,rgba(255,255,255,.9),rgba(160,240,255,.25) 60%,transparent)" : `radial-gradient(circle at 50% 50%,rgba(${warpColor},.55),rgba(${warpColor},.12) 55%,transparent 80%)`;
      if (bloom) bloom.strength = 0.9 + 0.8 * warp + 1.4 * push + 1.2 * bell(t, T.burst, 0.2);

      // stars
      const env = easeOut(seg(t, 0, 1.2));
      tubeMat.opacity = env;
      sky.position.copy(camera.position);
      skyMat.opacity = 0.9 * env;
      clouds.forEach((c) => {
        const d = Math.abs(c.sprite.position.z - camera.position.z);
        c.mat.opacity = c.base * env * clamp01((60 - d) / 25) * clamp01((d - 1.5) / 4);
      });

      // brief orb, then the shatter
      const orbIn = easeOut(seg(t, 0.4, 1.2));
      const shat = seg(t, T.shatter, T.shatter + 0.25);
      const orbK = orbIn * (1 - shat);
      const pulse = 1 + 0.08 * Math.sin(t * 6);
      orb.visible = orbK > 0.001;
      orb.scale.setScalar(orbK * pulse * (1 + shat * 0.8));
      orbMat.opacity = orbK;
      orbHalo.scale.setScalar(3.2 * pulse * (orbIn + shat * 0.8) * (1 - easeOut(seg(t, T.shatter + 0.05, T.shatter + 0.45))));
      orbHaloMat.opacity = Math.min(0.9, orbIn * 0.8 + shat * 0.3);
      orbRing.rotation.set(t * 0.7, t * 0.9, 0);
      orbRing.scale.setScalar(1.1 + shat * 3);
      orbRingMat.opacity = orbIn * (1 - shat) * 0.8;
      briefMat.opacity = orbIn * (1 - seg(t, T.shatter - 0.35, T.shatter));
      const sp = seg(t, T.shatter, T.shatter + 1.6);
      shards.visible = sp > 0 && sp < 1;
      if (shards.visible) {
        const d = easeOut(sp);
        for (let i = 0; i < shardCount; i += 1) {
          shardPos[i * 3] = ORB.x + shardDir[i * 3] * d;
          shardPos[i * 3 + 1] = ORB.y + shardDir[i * 3 + 1] * d;
          shardPos[i * 3 + 2] = ORB.z + shardDir[i * 3 + 2] * d;
        }
        (shardGeo.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
        shardMat.opacity = 1 - sp;
      }
      seedTrails.forEach((tr, i) => {
        const h = easeIn(seg(t, T.shatter + 0.05 + i * 0.04, T.shatter + 1.1 + i * 0.35));
        const alpha = 1 - seg(t, WORLD_START[0] + 0.3, WORLD_START[0] + 0.9);
        const target = L.worlds[i].agent.clone().add(new THREE.Vector3(0, L.worlds[i].agentH * 0.5, 0));
        updateTrail(tr, (x, out) => bez(ORB, seedCtrl[i], target, x, out), h, 0.22, h > 0 ? alpha : 0);
      });

      // worlds
      AGENTS.forEach((a, i) => {
        const w = worlds[i];
        const lw = L.worlds[i];
        const s = WORLD_START[i];
        const local = t - s;
        const near = t > s - 0.7 && t < s + WORLD_LEN + 1.0;
        const fade = seg(t, s - 0.7, s + 0.1) * (1 - seg(t, s + WORLD_LEN + 0.2, s + WORLD_LEN + 1.0));
        w.group.visible = near;
        w.cloudMat.opacity = 0.9 * fade;
        w.group.children[0].rotation.y = t * 0.05;
        if (near) w.anim(t, local, fade);

        // agent: materialise as the camera arrives
        const reveal = easeInOut(seg(t, s + 0.25, s + 0.95));
        const h = lw.agentH * (1 + 0.015 * Math.sin((t * Math.PI * 2) / 3 + i));
        const wd = h * ART_ASPECT;
        const yaw = Math.atan2(camera.position.x - lw.agent.x, camera.position.z - lw.agent.z);
        const bodyOn = reveal > 0.001 && fade > 0.01 && !!w.body.u.map.value;
        w.body.mesh.visible = bodyOn;
        w.body.mesh.position.set(lw.agent.x, lw.agent.y - ART_FEET * h, lw.agent.z);
        w.body.mesh.rotation.set(0, yaw, 0);
        w.body.mesh.scale.set(wd, h, 1);
        w.body.u.reveal.value = reveal;
        w.body.u.time.value = t;
        w.body.u.opacity.value = fade;
        w.foot.position.set(lw.agent.x, lw.agent.y + 0.01, lw.agent.z);
        w.footMat.opacity = 0.55 * reveal * fade;

        // the hologram materialises from the gesture
        const hr = easeOut(seg(t, s + 0.85, s + 1.35));
        w.holo.mesh.visible = hr > 0 && fade > 0.01;
        w.holo.mesh.position.copy(lw.screen);
        w.holo.mesh.position.y += 0.06 * Math.sin(t * 1.4 + i);
        w.holo.mesh.rotation.set(-0.05, lw.rotY + 0.03 * Math.sin(t * 0.9 + i), 0.015 * Math.sin(t * 1.1));
        w.holo.mesh.scale.set(lw.sw * mix(0.85, 1, hr), lw.sh, 1);
        w.holo.u.reveal.value = hr;
        w.holo.u.opacity.value = fade;
        w.holo.u.time.value = t;
        if (w.holo.mesh.visible) {
          const p = seg(t, s + 0.9, s + 2.1);
          paintHolo(w.holo, `${Math.round(p * 80)}|${Math.round(t * 8) % 8}`, (g) => DRAW[i](g, a, p, t));
        }

        // energy streaming from the hands into the hologram
        const flow = seg(t, s + 0.7, s + 1.0) * (1 - seg(t, s + 2.0, s + 2.4)) * fade;
        w.streams.forEach((st, si) => {
          st.mat.opacity = flow;
          const [u, v] = a.hands[si];
          handPt.set(lw.agent.x, lw.agent.y, lw.agent.z).addScaledVector(camRight, (u - 0.5) * wd);
          handPt.y += v * h;
          tmpB.copy(lw.screen);
          tmpA.copy(handPt).lerp(tmpB, 0.5).add(new THREE.Vector3(0, 0.9, 0.3));
          st.sprites.forEach((sp2, k) => {
            sp2.visible = flow > 0.001;
            if (!sp2.visible) return;
            const f = (t * 0.9 + k / st.sprites.length) % 1;
            bez(handPt, tmpA, tmpB, f, sp2.position);
            sp2.position.x += Math.sin(t * 5 + k * 1.3) * 0.08 * Math.sin(f * Math.PI);
            sp2.position.y += Math.cos(t * 4 + k * 1.7) * 0.08 * Math.sin(f * Math.PI);
            sp2.scale.setScalar(0.05 + 0.09 * Math.sin(f * Math.PI));
          });
        });
      });

      // convergence streams
      convTrails.forEach((tr, i) => {
        const h = easeIn(seg(t, T.conv - 0.5 + i * 0.06, T.burst));
        updateTrail(tr, convPath(i), h, 0.45, h > 0 && t < T.burst + 0.05 ? 1 : 0);
      });

      // the energy gathers at the centre before the collision
      const gather = seg(t, T.conv - 0.6, T.burst);
      core.visible = gather > 0 && t < T.burst + 0.3;
      core.scale.setScalar(0.6 + 3.2 * easeIn(gather) * (1 + 0.1 * Math.sin(t * 20)));
      coreMat.opacity = 0.9 * gather;
      // collision
      const bp = seg(t, T.burst - 0.05, T.burst + 0.7);
      burstFlash.visible = bp > 0 && bp < 1;
      burstFlash.scale.setScalar(2 + 16 * easeOut(bp));
      burstFlashMat.opacity = 1 - bp;
      shock.visible = bp > 0 && bp < 1;
      shock.lookAt(camera.position);
      shock.scale.setScalar(0.5 + 14 * easeOut(bp));
      shockMat.opacity = 0.9 * (1 - bp);
      const bb = seg(t, T.burst, T.burst + 1.8);
      burst.visible = bb > 0 && bb < 1;
      if (burst.visible) {
        const d = easeOut(bb);
        for (let i = 0; i < burstN; i += 1) {
          burstPos[i * 3] = F.x + burstDir[i * 3] * d;
          burstPos[i * 3 + 1] = F.y + burstDir[i * 3 + 1] * d;
          burstPos[i * 3 + 2] = F.z + burstDir[i * 3 + 2] * d;
        }
        (burstGeo.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
        burstMat.opacity = 1 - bb;
      }

      // product
      const pk = seg(t, T.burst, T.burst + 0.7);
      product.visible = pk > 0;
      if (product.visible) {
        product.scale.setScalar(Math.max(0.01, backOut(pk)));
        product.rotation.y = 0.08 * Math.sin(t * 0.6);
        product.position.y = F.y + 0.5 + 0.08 * Math.sin(t * 1.2);
        prodHaloMat.opacity = 0.35 * pk;
        orbitRings.forEach(({ ring, m, bead, k }) => {
          ring.rotation.z = t * (0.4 + k * 0.1);
          m.opacity = 0.45 * pk;
          const ang = t * 1.2 + k;
          bead.position.set(Math.cos(ang) * (2.6 + k * 0.22), Math.sin(ang) * (2.6 + k * 0.22), 0);
        });
        drawProduct(t);
      }
      teamFloor.position.set(F.x, F.y - 2.74, F.z);
      teamFloorMat.opacity = 0.5 * pk;
      team.forEach((m, i) => {
        const reveal = easeInOut(seg(t, T.burst + 0.4 + i * 0.12, T.burst + 1.0 + i * 0.12));
        // the team lines up in a gentle arc under the product
        const spread = portrait ? 1.15 : 1.95;
        const x = F.x + (i - 2) * spread;
        const z = F.z + 0.6 - Math.abs(i - 2) * 0.45;
        const hh = portrait ? 1.7 : 1.9;
        m.mesh.visible = reveal > 0.001 && !!agentTex[i];
        if (!m.mesh.visible) return;
        if (!m.u.map.value) m.u.map.value = agentTex[i];
        m.mesh.position.set(x, F.y - 2.75 - ART_FEET * hh, z);
        m.mesh.rotation.set(0, Math.atan2(camera.position.x - x, camera.position.z - z), 0);
        m.mesh.scale.set(hh * ART_ASPECT, hh, 1);
        m.u.reveal.value = reveal;
        m.u.time.value = t;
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
      L = makeLayout();
      buildPath();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      composer?.setSize(w, h);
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
      const dt = Math.min(0.25, (now - last) / 1000);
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
        worlds.forEach((w) => (w.holo.lastKey = ""));
        prodKey = "";
        update(t);
        render();
      },
      finish: () => finish(true),
    };
    if (debug) (window as unknown as { __exilenceConvergence?: typeof debugApi }).__exilenceConvergence = debugApi;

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
    <div ref={rootRef} className="cvi-root" data-nosnippet role="dialog" aria-label="Exilence intro: five AI agents build a support assistant">
      <style>{INTRO_CSS}</style>
      <canvas ref={canvasRef} className="cvi-canvas" aria-hidden="true" />
      <div ref={flashRef} className="cvi-flash" aria-hidden="true" />
      <div className="cvi-vignette" aria-hidden="true" />
      <div className="cvi-top">
        <div className="cvi-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="cvi-logo" src="/logo.png" alt="Exilence" />
          <span ref={kickerRef} className="cvi-kicker">
            <i />
            The convergence
          </span>
        </div>
        <button type="button" className="cvi-skip" onClick={() => finish(true)}>
          Skip intro
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
      <ol ref={stepsRef} className="cvi-steps" aria-hidden="true">
        {STEPS.map((s, i) => (
          <li key={s.key} className="cvi-step" style={{ ["--c" as string]: s.css }}>
            <span className="cvi-n">{String(i + 1).padStart(2, "0")}</span>
            <i>
              <b />
            </i>
            <span className="cvi-l">{s.label}</span>
          </li>
        ))}
      </ol>
      <div ref={captionRef} className="cvi-caption">
        <div className="cvi-avatar">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={avatarRef} src="/brand/exilence-mark.webp" alt="" className="is-mark" />
        </div>
        <div className="cvi-text">
          <div className="cvi-who">
            <b ref={whoRef}>Client brief</b>
            <span ref={roleRef}>Support</span>
          </div>
          <div className="cvi-line" aria-live="polite">
            <span ref={lineRef} />
            <span className="cvi-caret" />
          </div>
        </div>
      </div>
    </div>,
    portalTarget
  );
}
