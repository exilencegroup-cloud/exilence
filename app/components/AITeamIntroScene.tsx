"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import * as THREE from "three";

const ASSET_VERSION = "final-agents-v4";

/*
 * "Solve a client problem live" intro.
 *
 * A client brief types in, the brief travels from agent to agent as a glowing packet,
 * each agent says what it did, and the team assembles on the result.
 *
 * Edit the story here:
 * - BRIEF: the client problem that types in, and the short version shown top-left.
 * - agents[].line / agents[].status: what each agent says and the status under the brief.
 * - RESULT: the number that counts up at the end and the line under it.
 *
 * Review frame by frame: open /?intro=replay&introdebug=1, then in the console
 * __exilenceIntro.seek(4.5) shows the moment at 4.5 s (__exilenceIntro.duration is the total).
 */

const BRIEF = {
  label: "Client brief · Support team",
  problem: "500 support tickets a day. Most are repeats.",
  short: "500 support tickets a day.",
  handoff: "Sending to the Exilence AI team",
};

const RESULT = {
  value: 60,
  suffix: "% less manual work",
  note: "Illustrative example",
};

const STAGES = ["Brief", "Research", "Design", "Build", "Launch", "Result"];

type AgentConfig = {
  name: string;
  role: string;
  line: string;
  status: string;
  stage: number;
  accent: string;
  ink: string;
  asset: string;
  aspect: number;
};

const agents: AgentConfig[] = [
  {
    name: "Aurora",
    role: "Research Analyst",
    line: "68% of tickets are the same 12 questions.",
    status: "Aurora is researching the tickets",
    stage: 1,
    accent: "#FFD984",
    ink: "#B8860B",
    asset: "/agents/final/aurora-final.webp",
    aspect: 760 / 1500,
  },
  {
    name: "Atom",
    role: "System Architect",
    line: "AI answers. People handle the edge cases.",
    status: "Atom is designing the workflow",
    stage: 2,
    accent: "#59FFF1",
    ink: "#0E9F98",
    asset: "/agents/final/atom-final.webp",
    aspect: 760 / 1500,
  },
  {
    name: "Nexa",
    role: "Developer",
    line: "Built the agent and plugged it into the helpdesk.",
    status: "Nexa is building the support agent",
    stage: 3,
    accent: "#F06BFF",
    ink: "#B43BC6",
    asset: "/agents/final/nexa-final.webp",
    aspect: 760 / 1500,
  },
  {
    name: "Sage",
    role: "Marketer",
    line: "Live on chat and email.",
    status: "Sage and Lumi are launching and testing",
    stage: 4,
    accent: "#B896FF",
    ink: "#7451D1",
    asset: "/agents/final/sage-final.webp",
    aspect: 760 / 1500,
  },
  {
    name: "Lumi",
    role: "Tester",
    line: "Tested on 1,000 real tickets.",
    status: "Sage and Lumi are launching and testing",
    stage: 4,
    accent: "#66D8FF",
    ink: "#1B8FC4",
    asset: "/agents/final/lumi-final.webp",
    aspect: 760 / 1500,
  },
];

type IntroLayout = {
  cameraY: number;
  introCameraZ: number;
  finalCameraZ: number;
  lookAtY: number;
  pairScale: number;
  revealPositions: THREE.Vector3[];
  revealScale: number;
  teamPositions: THREE.Vector3[];
  teamScale: number;
};

function getIntroLayout(width: number, height: number): IntroLayout {
  const isMobile = width < 700;
  const isCompactDesktop = width >= 700 && width < 1280;
  const isShort = height < 820;
  const isVeryShort = height < 700;
  const revealScale = isMobile ? 0.5 : isVeryShort ? 0.6 : isCompactDesktop ? 0.68 : isShort ? 0.72 : 0.78;
  const pairScale = isMobile ? 0.46 : isVeryShort ? 0.54 : isCompactDesktop ? 0.6 : isShort ? 0.64 : 0.7;
  const teamScale = isMobile ? 0.38 : isVeryShort ? 0.46 : isCompactDesktop ? 0.52 : isShort ? 0.56 : 0.62;
  const revealSpread = isMobile ? 1.05 : isCompactDesktop ? 1.62 : isShort ? 1.82 : 2.1;
  const edgeSpread = isMobile ? 1.72 : isCompactDesktop ? 2.5 : isShort ? 2.9 : 3.45;
  const teamStep = isMobile ? 0.78 : isCompactDesktop ? 1.08 : isShort ? 1.2 : 1.38;
  const teamEdge = isMobile ? 1.56 : isCompactDesktop ? 2.08 : isShort ? 2.42 : 2.76;
  const revealY = isMobile ? -0.1 : isVeryShort ? -0.02 : isShort ? -0.06 : -0.1;
  const teamY = isMobile ? -0.34 : isVeryShort ? -0.22 : isShort ? -0.28 : -0.28;

  return {
    cameraY: isMobile ? 0.96 : isVeryShort ? 0.94 : 1.02,
    introCameraZ: isMobile ? 12.4 : isVeryShort ? 12.2 : isCompactDesktop ? 11.6 : isShort ? 11.1 : 10.4,
    finalCameraZ: isMobile ? 12.2 : isVeryShort ? 11.9 : isCompactDesktop ? 11.55 : isShort ? 10.85 : 10.1,
    lookAtY: isMobile ? 0.54 : isVeryShort ? 0.48 : 0.62,
    pairScale,
    revealScale,
    teamScale,
    revealPositions: [
      new THREE.Vector3(-revealSpread, revealY, 0.32),
      new THREE.Vector3(0, revealY + 0.02, -0.04),
      new THREE.Vector3(revealSpread, revealY, 0.32),
      new THREE.Vector3(-edgeSpread, revealY - 0.04, 0.12),
      new THREE.Vector3(edgeSpread, revealY - 0.04, 0.12),
    ],
    teamPositions: [
      new THREE.Vector3(-teamEdge, teamY, 0.2),
      new THREE.Vector3(-teamStep, teamY + 0.02, -0.08),
      new THREE.Vector3(0, teamY + 0.04, -0.28),
      new THREE.Vector3(teamStep, teamY + 0.02, -0.08),
      new THREE.Vector3(teamEdge, teamY, 0.2),
    ],
  };
}

function createGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const gradient = context.createRadialGradient(256, 256, 16, 256, 256, 250);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.26, "rgba(255,255,255,0.36)");
  gradient.addColorStop(0.65, "rgba(255,255,255,0.08)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 512, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const AGENT_HEIGHT = 4.24;

function createAgentPlane(agent: AgentConfig, texture: THREE.Texture, glowTexture: THREE.Texture | null) {
  const group = new THREE.Group();
  const height = AGENT_HEIGHT;
  const width = height * agent.aspect;

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;

  const imageMaterial = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.04,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const image = new THREE.Mesh(new THREE.PlaneGeometry(width, height), imageMaterial);
  image.position.y = height / 2 - 0.54;
  image.renderOrder = 4;
  group.add(image);

  let glowMaterial: THREE.MeshBasicMaterial | null = null;
  if (glowTexture) {
    glowMaterial = new THREE.MeshBasicMaterial({
      map: glowTexture,
      color: agent.accent,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(width * 2.6, height * 1.05), glowMaterial);
    glow.position.set(0, height * 0.48, -0.18);
    glow.renderOrder = 1;
    group.add(glow);
  }

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(width * 0.82, 48),
    new THREE.MeshBasicMaterial({
      color: "#000000",
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  shadow.position.set(0, -0.67, -0.08);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.y = 0.32;
  shadow.renderOrder = 0;
  group.add(shadow);

  group.userData.imageMaterial = imageMaterial;
  group.userData.glowMaterial = glowMaterial;
  group.visible = false;
  group.scale.setScalar(0.78);
  return group;
}

/* The brief, travelling between agents: a glowing orb with a small spinning core. */
function createPacket(glowTexture: THREE.Texture | null) {
  const group = new THREE.Group();
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: "#FFFFFF",
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 1), coreMaterial);
  core.renderOrder = 6;
  group.add(core);

  let haloMaterial: THREE.MeshBasicMaterial | null = null;
  if (glowTexture) {
    haloMaterial = new THREE.MeshBasicMaterial({
      map: glowTexture,
      color: "#FFFFFF",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), haloMaterial);
    halo.renderOrder = 5;
    group.add(halo);
  }

  group.userData.core = core;
  return { group, core, coreMaterial, haloMaterial };
}

function disposeObject(object: THREE.Object3D) {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Points || child instanceof THREE.Line) {
      child.geometry?.dispose();
      const material = child.material;
      if (Array.isArray(material)) {
        material.forEach((item) => item.dispose());
      } else {
        material?.dispose();
      }
    }
  });
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/*
 * One small picture per stage, drawn inside the caption card, so visitors see what each agent did
 * without reading. Each replays its CSS animation when its card appears (the card is re-mounted).
 */
const INTRO_VISUAL_CSS = `
@keyframes xi-pop { from { opacity: 0; transform: translateY(6px) scale(.96); } to { opacity: 1; transform: none; } }
@keyframes xi-draw { from { stroke-dashoffset: var(--xi-len); } to { stroke-dashoffset: 0; } }
@keyframes xi-arc { from { stroke-dashoffset: var(--xi-from); } to { stroke-dashoffset: var(--xi-to); } }
@keyframes xi-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.xi-pop { opacity: 0; animation: xi-pop .45s cubic-bezier(.2,.8,.2,1) forwards; }
.xi-draw { stroke-dasharray: var(--xi-len); stroke-dashoffset: var(--xi-len); animation: xi-draw .6s ease-out forwards; }
.xi-arc { animation: xi-arc 1s cubic-bezier(.2,.8,.2,1) forwards; }
.xi-grow { transform: scaleX(0); transform-origin: left center; animation: xi-grow 1.1s cubic-bezier(.2,.8,.2,1) forwards; }
`;

function delay(seconds: number) {
  return { animationDelay: `${seconds}s` };
}

function ResearchVisual({ ink }: { ink: string }) {
  const circumference = 2 * Math.PI * 30;
  const questions = [
    ["Where is my order?", 142],
    ["Reset my password", 96],
    ["Refund status", 71],
  ] as const;
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 76 76" className="h-[4.75rem] w-[4.75rem] shrink-0 -rotate-90">
        <circle cx="38" cy="38" r="30" fill="none" stroke="#E7E9EE" strokeWidth="9" />
        <circle
          cx="38"
          cy="38"
          r="30"
          fill="none"
          stroke={ink}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          className="xi-arc"
          style={{
            ["--xi-from" as string]: `${circumference}`,
            ["--xi-to" as string]: `${circumference * (1 - 0.68)}`,
            strokeDashoffset: circumference,
          }}
        />
        <text x="38" y="43" textAnchor="middle" transform="rotate(90 38 38)" fontSize="15" fontWeight="800" fill="#090A0C">
          68%
        </text>
      </svg>
      <div className="min-w-0 flex-1 space-y-1">
        {questions.map(([label, count], index) => (
          <div key={label} className="xi-pop flex items-center gap-2 text-[11px] font-semibold text-[#2A2F37]" style={delay(0.15 + index * 0.12)}>
            <span className="truncate">{label}</span>
            <span className="ml-auto rounded-full px-1.5 py-px text-[10px] font-bold text-white" style={{ backgroundColor: ink }}>
              ×{count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FlowVisual({ ink }: { ink: string }) {
  const node = (x: number, y: number, label: string, tone: "plain" | "accent" | "muted", wait: number) => (
    <g className="xi-pop" style={delay(wait)}>
      <rect
        x={x}
        y={y}
        width="70"
        height="24"
        rx="12"
        fill={tone === "accent" ? ink : "#FFFFFF"}
        stroke={tone === "muted" ? "#9AA1AC" : ink}
        strokeWidth="1.5"
        strokeDasharray={tone === "muted" ? "3 3" : undefined}
      />
      <text x={x + 35} y={y + 16} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={tone === "accent" ? "#FFFFFF" : "#111318"}>
        {label}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 270 78" className="h-[5.2rem] w-full max-w-[19rem]">
      <path d="M72 39 H98" stroke={ink} strokeWidth="2" fill="none" className="xi-draw" style={{ ["--xi-len" as string]: "26", ...delay(0.25) }} />
      <path d="M170 33 C182 33 184 14 196 14" stroke={ink} strokeWidth="2" fill="none" className="xi-draw" style={{ ["--xi-len" as string]: "40", ...delay(0.55) }} />
      <path d="M170 45 C182 45 184 64 196 64" stroke="#9AA1AC" strokeWidth="1.5" strokeDasharray="3 3" fill="none" className="xi-pop" style={delay(0.8)} />
      {node(0, 27, "Ticket", "plain", 0)}
      {node(99, 27, "AI agent", "accent", 0.3)}
      {node(197, 2, "Answered ✓", "plain", 0.65)}
      {node(197, 52, "Your team", "muted", 0.9)}
      <text x="118" y="68" fontSize="8.5" fill="#6B7280" className="xi-pop" style={delay(1)}>edge cases</text>
    </svg>
  );
}

function ChatVisual({ ink }: { ink: string }) {
  return (
    <div className="w-full max-w-[17rem] overflow-hidden rounded-xl border border-[#E4E6EB] bg-[#F7F8FA]">
      <div className="flex items-center justify-between border-b border-[#E4E6EB] bg-white px-2.5 py-1">
        <span className="text-[10px] font-bold text-[#2A2F37]">Support chat</span>
        <span className="flex items-center gap-1 text-[9px] font-semibold text-[#14804A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
          Helpdesk connected
        </span>
      </div>
      <div className="space-y-1.5 p-2">
        <div className="xi-pop ml-auto w-fit max-w-[80%] rounded-lg rounded-br-sm bg-[#E4E6EB] px-2 py-1 text-[10.5px] font-medium text-[#111318]" style={delay(0.15)}>
          Where is my order?
        </div>
        <div className="xi-pop w-fit max-w-[88%] rounded-lg rounded-bl-sm px-2 py-1 text-[10.5px] font-medium text-white" style={{ backgroundColor: ink, ...delay(0.6) }}>
          It ships today. Tracking is in your inbox.
        </div>
      </div>
    </div>
  );
}

function LaunchVisual({ ink }: { ink: string }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {["Chat", "Email", "Handoff to team"].map((label, index) => (
        <span
          key={label}
          className="xi-pop inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-bold"
          style={{ borderColor: ink, color: ink, ...delay(0.1 + index * 0.15) }}
        >
          <span aria-hidden>✓</span>
          {label}
        </span>
      ))}
    </div>
  );
}

function TestVisual({ ink }: { ink: string }) {
  return (
    <div className="w-full">
      <div className="h-2 overflow-hidden rounded-full bg-[#E7E9EE]">
        <div className="xi-grow h-full rounded-full" style={{ backgroundColor: ink, ...delay(0.1) }} />
      </div>
      <p className="xi-pop mt-1 text-[10.5px] font-bold text-[#2A2F37]" style={delay(0.9)}>
        1,000 / 1,000 tickets tested <span style={{ color: ink }}>✓</span>
      </p>
    </div>
  );
}

function AgentVisual({ index, ink }: { index: number; ink: string }) {
  if (index === 0) return <ResearchVisual ink={ink} />;
  if (index === 1) return <FlowVisual ink={ink} />;
  if (index === 2) return <ChatVisual ink={ink} />;
  if (index === 3) return <LaunchVisual ink={ink} />;
  return <TestVisual ink={ink} />;
}

function ResultBars() {
  const rows = [
    { label: "Before", value: 500, width: "100%", color: "rgba(255,255,255,0.28)" },
    { label: "After", value: 200, width: "40%", color: "#B7F7D1" },
  ];
  return (
    <div className="mx-auto mt-5 w-full max-w-[26rem] space-y-2 text-left">
      {rows.map((row, index) => (
        <div key={row.label} className="flex items-center gap-3 text-xs text-white/70 sm:text-sm">
          <span className="w-12 shrink-0">{row.label}</span>
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div className="xi-grow h-full rounded-full" style={{ width: row.width, backgroundColor: row.color, ...delay(0.2 + index * 0.35) }} />
          </div>
          <span className="w-10 shrink-0 text-right font-semibold text-white">{row.value}</span>
        </div>
      ))}
      <p className="pt-1 text-center text-[11px] text-white/50">tickets a day that need a person</p>
    </div>
  );
}

/* The problem, shown: a support inbox flooding with the same questions while the counter climbs. */
const INBOX_ROWS = [
  { text: "Where is my order?", repeat: true, ago: "now" },
  { text: "Reset my password", repeat: false, ago: "1m" },
  { text: "Where is my order?", repeat: true, ago: "1m" },
  { text: "Refund status?", repeat: false, ago: "2m" },
  { text: "Where is my order?", repeat: true, ago: "2m" },
];

function BriefInbox({
  rowsRef,
  countRef,
}: {
  rowsRef: RefObject<HTMLDivElement | null>;
  countRef: RefObject<HTMLSpanElement | null>;
}) {
  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-black/35">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">Support inbox</span>
        <span className="flex items-center gap-1.5 rounded-full bg-[#FF5A5F] px-2 py-0.5 text-[11px] font-bold text-white shadow-[0_0_18px_rgba(255,90,95,0.55)]">
          <span ref={countRef}>0</span> open
        </span>
      </div>
      <div ref={rowsRef} className="divide-y divide-white/[0.06]">
        {INBOX_ROWS.map((row, index) => (
          <div key={index} className="flex items-center gap-3 px-4 py-1.5 sm:py-2">
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${row.repeat ? "bg-[#FFB547]" : "bg-white/35"}`} />
            <span className={`truncate text-[13px] ${row.repeat ? "font-semibold text-white" : "text-white/60"}`}>{row.text}</span>
            {row.repeat ? (
              <span className="shrink-0 rounded-full border border-[#FFB547]/50 px-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#FFB547]">
                Repeat
              </span>
            ) : null}
            <span className="ml-auto shrink-0 text-[10px] text-white/35">{row.ago}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

type AITeamIntroSceneProps = {
  onComplete?: () => void;
};

type Caption = "none" | "pair" | number;

export default function AITeamIntroScene({ onComplete }: AITeamIntroSceneProps) {
  const [hasMounted, setHasMounted] = useState(false);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [caption, setCaption] = useState<Caption>("none");
  const [stageIndex, setStageIndex] = useState(-1);
  const overlayRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const briefRef = useRef<HTMLDivElement>(null);
  const briefTextRef = useRef<HTMLSpanElement>(null);
  const briefHandoffRef = useRef<HTMLParagraphElement>(null);
  const inboxRowsRef = useRef<HTMLDivElement>(null);
  const inboxCountRef = useRef<HTMLSpanElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const statusDotRef = useRef<HTMLSpanElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<(HTMLDivElement | null)[]>([]);
  const logoRef = useRef<HTMLDivElement>(null);
  const finalRef = useRef<HTMLDivElement>(null);
  const resultNumberRef = useRef<HTMLSpanElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  const captionAgent = useMemo(() => (typeof caption === "number" ? agents[caption] ?? null : null), [caption]);

  const finishIntro = useCallback((redirectHome = false) => {
    timelineRef.current?.kill();
    timelineRef.current = null;
    cleanupRef.current?.();
    cleanupRef.current = null;
    document.documentElement.classList.remove("ai-team-intro-active");
    setIsVisible(false);
    onComplete?.();

    if (redirectHome && typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        if (window.location.pathname !== "/" || window.location.search || window.location.hash) {
          window.location.assign("/");
        }
      });
    }
  }, [onComplete]);

  useEffect(() => {
    setHasMounted(true);
    setPortalTarget(document.body);
  }, []);

  useEffect(() => {
    if (!hasMounted || typeof window === "undefined") return undefined;

    const frameId = window.requestAnimationFrame(() => setIsVisible(true));
    return () => window.cancelAnimationFrame(frameId);
  }, [hasMounted]);

  useEffect(() => {
    if (!isVisible || typeof window === "undefined") return undefined;

    const canvas = canvasRef.current;
    const overlay = overlayRef.current;
    if (!canvas || !overlay) return undefined;

    document.documentElement.classList.add("ai-team-intro-active");

    const isDebug = new URLSearchParams(window.location.search).get("introdebug") === "1";
    let frameId = 0;
    let disposed = false;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2("#050607", 0.04);

    const layout = getIntroLayout(window.innerWidth, window.innerHeight);
    const camera = new THREE.PerspectiveCamera(39, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, layout.cameraY, layout.introCameraZ);
    camera.lookAt(0, layout.lookAtY, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const stage = new THREE.Mesh(
      new THREE.CircleGeometry(8.8, 120),
      new THREE.MeshBasicMaterial({
        color: "#080A0D",
        transparent: true,
        opacity: 0.92,
      })
    );
    stage.rotation.x = -Math.PI / 2;
    stage.position.y = -0.71;
    scene.add(stage);

    const grid = new THREE.GridHelper(13, 34, "#2E3B45", "#151B20");
    grid.position.y = -0.7;
    scene.add(grid);

    const glowTexture = createGlowTexture();
    const loader = new THREE.TextureLoader();
    const agentGroups = agents.map((agent, index) => {
      const group = createAgentPlane(agent, loader.load(`${agent.asset}?v=${ASSET_VERSION}`), glowTexture);
      group.position.set((index - 2) * 1.55, -0.4, 4.9);
      group.rotation.y = (index - 2) * -0.22;
      group.scale.setScalar(0.18);
      scene.add(group);
      return group;
    });

    const coreMaterial = new THREE.MeshBasicMaterial({
      color: "#FFFFFF",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 2), coreMaterial);
    core.position.set(0, 1.32, -0.75);
    scene.add(core);

    const lineMaterials: THREE.LineBasicMaterial[] = [];
    layout.teamPositions.forEach((position, index) => {
      const material = new THREE.LineBasicMaterial({
        color: agents[index].accent,
        transparent: true,
        opacity: 0,
      });
      lineMaterials.push(material);
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(position.x, 1.42, position.z - 0.1),
          core.position,
        ]),
        material
      );
      scene.add(line);
    });

    // The brief "packet" and the trail it leaves between agents.
    const packet = createPacket(glowTexture);
    packet.group.position.set(0, 1.9, 3.2);
    packet.group.visible = false;
    scene.add(packet.group);
    const packetColor = new THREE.Color("#FFFFFF");
    const applyPacketColor = () => {
      packet.coreMaterial.color.copy(packetColor);
      packet.haloMaterial?.color.copy(packetColor);
    };

    const trailCount = 36;
    const trailPositions = new Float32Array(trailCount * 3);
    const trailGeometry = new THREE.BufferGeometry();
    trailGeometry.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
    const trailMaterial = new THREE.PointsMaterial({
      color: "#FFFFFF",
      size: 0.05,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const trail = new THREE.Points(trailGeometry, trailMaterial);
    scene.add(trail);
    let trailHead = 0;

    const particleCount = 520;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let index = 0; index < particleCount; index += 1) {
      particlePositions[index * 3] = (Math.random() - 0.5) * 14;
      particlePositions[index * 3 + 1] = Math.random() * 5.4 - 0.3;
      particlePositions[index * 3 + 2] = (Math.random() - 0.5) * 9 - 1.8;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: "#FFFFFF",
      size: 0.015,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    window.addEventListener("resize", resize);

    const projectToScreen = (point: THREE.Vector3) => {
      const projected = point.clone().project(camera);
      return {
        x: (projected.x * 0.5 + 0.5) * window.innerWidth,
        y: (-projected.y * 0.5 + 0.5) * window.innerHeight,
      };
    };

    // Small name tags float above each agent's head.
    const tagAnchor = new THREE.Vector3(0, AGENT_HEIGHT - 0.38, 0.06);
    const updateTags = () => {
      camera.updateMatrixWorld();
      scene.updateMatrixWorld();
      const width = window.innerWidth;
      const height = window.innerHeight;
      tagRefs.current.forEach((tag, index) => {
        const group = agentGroups[index];
        if (!tag || !group?.visible) return;
        const point = projectToScreen(group.localToWorld(tagAnchor.clone()));
        const tagWidth = tag.offsetWidth || 120;
        const tagHeight = tag.offsetHeight || 28;
        const x = clamp(point.x - tagWidth / 2, 12, width - tagWidth - 12);
        const y = clamp(point.y - tagHeight - 6, 12, height - tagHeight - 12);
        tag.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
      });
    };

    const clock = new THREE.Clock();
    const render = () => {
      const elapsed = clock.getElapsedTime();
      particles.rotation.y = elapsed * 0.018;
      grid.rotation.z = Math.sin(elapsed * 0.12) * 0.01;
      core.rotation.x = elapsed * 0.95;
      core.rotation.y = elapsed * 1.15;
      packet.core.rotation.x = elapsed * 1.6;
      packet.core.rotation.y = elapsed * 2.1;
      const pulse = 1 + Math.sin(elapsed * 6) * 0.08;
      packet.group.children[1]?.scale.setScalar(pulse);

      if (packet.group.visible) {
        // Shift the trail and push the packet's position at its head.
        trailPositions[trailHead * 3] = packet.group.position.x;
        trailPositions[trailHead * 3 + 1] = packet.group.position.y;
        trailPositions[trailHead * 3 + 2] = packet.group.position.z;
        trailHead = (trailHead + 1) % trailCount;
        trailGeometry.attributes.position.needsUpdate = true;
      }

      agentGroups.forEach((group, index) => {
        if (!group.visible) return;
        group.rotation.z = Math.sin(elapsed * 1.1 + index) * 0.012;
      });

      updateTags();
      renderer.render(scene, camera);
      if (!disposed) frameId = window.requestAnimationFrame(render);
    };
    render();

    const tags = () => tagRefs.current.filter((element): element is HTMLDivElement => Boolean(element));
    const setStatus = (text: string, accent: string) => {
      if (statusRef.current) statusRef.current.textContent = text;
      if (statusDotRef.current) {
        statusDotRef.current.style.backgroundColor = accent;
        statusDotRef.current.style.color = accent;
      }
    };
    const chestOf = (index: number, scale: number) => {
      const position = layout.revealPositions[index];
      return new THREE.Vector3(position.x, position.y + AGENT_HEIGHT * 0.5 * scale, position.z + 0.45);
    };

    gsap.set(briefRef.current, { opacity: 0, y: 18, scale: 0.98 });
    gsap.set(briefHandoffRef.current, { opacity: 0 });
    const inboxRows = inboxRowsRef.current ? Array.from(inboxRowsRef.current.children) : [];
    gsap.set(inboxRows, { opacity: 0, y: -14 });
    if (inboxCountRef.current) inboxCountRef.current.textContent = "0";
    gsap.set(headerRef.current, { opacity: 0, y: -10 });
    gsap.set(captionRef.current, { opacity: 0, y: 14 });
    gsap.set(progressRef.current, { opacity: 0 });
    gsap.set(tags(), { opacity: 0 });
    gsap.set(logoRef.current, { opacity: 0, y: -14, scale: 0.94 });
    gsap.set(finalRef.current, { opacity: 0, y: 18 });
    gsap.set(overlay, { opacity: 1 });
    if (briefTextRef.current) briefTextRef.current.textContent = "";
    if (resultNumberRef.current) resultNumberRef.current.textContent = "0";

    const timeline = gsap.timeline({
      paused: isDebug,
      defaults: { ease: "power3.out" },
      onComplete: () => {
        if (isDebug) return;
        gsap.to(overlay, {
          opacity: 0,
          duration: 0.7,
          ease: "power2.inOut",
          onComplete: () => finishIntro(),
        });
      },
    });
    timelineRef.current = timeline;

    // 1. The client brief types in.
    const typing = { count: 0 };
    const inboxCounter = { value: 0 };
    timeline
      .call(() => setStageIndex(0))
      .to(briefRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.5 })
      .to(progressRef.current, { opacity: 1, duration: 0.4 }, "<")
      .to(typing, {
        count: BRIEF.problem.length,
        duration: 0.9,
        ease: "none",
        onUpdate: () => {
          if (briefTextRef.current) {
            briefTextRef.current.textContent = BRIEF.problem.slice(0, Math.round(typing.count));
          }
        },
      }, "-=0.1")
      .to(inboxRows, { opacity: 1, y: 0, duration: 0.35, stagger: 0.17, ease: "power2.out" }, "<")
      .to(inboxCounter, {
        value: 500,
        duration: 1.3,
        ease: "power1.in",
        onUpdate: () => {
          if (inboxCountRef.current) inboxCountRef.current.textContent = String(Math.round(inboxCounter.value));
        },
      }, "<")
      .to(briefHandoffRef.current, { opacity: 1, duration: 0.3 }, "+=0.1")
      .to({}, { duration: 0.6 })
      // 2. The brief shrinks into the packet and the short version moves to the top-left.
      .call(() => {
        packet.group.visible = true;
        packet.group.position.set(0, 1.9, 3.2);
        packet.group.scale.setScalar(0.2);
        for (let index = 0; index < trailCount; index += 1) {
          trailPositions[index * 3] = 0;
          trailPositions[index * 3 + 1] = 1.9;
          trailPositions[index * 3 + 2] = 3.2;
        }
        packetColor.set("#FFFFFF");
        applyPacketColor();
        setStatus("Handing the brief to the AI team", "#FFFFFF");
      })
      .to(briefRef.current, { opacity: 0, scale: 0.6, y: -30, duration: 0.45, ease: "power2.in" })
      .to(packet.coreMaterial, { opacity: 1, duration: 0.3 }, "-=0.15")
      .to(packet.haloMaterial ?? {}, { opacity: 0.85, duration: 0.3 }, "<")
      .to(trailMaterial, { opacity: 0.55, duration: 0.3 }, "<")
      .to(packet.group.scale, { x: 1, y: 1, z: 1, duration: 0.45, ease: "back.out(2)" }, "<")
      .to(headerRef.current, { opacity: 1, y: 0, duration: 0.4 }, "<");

    // 3. Aurora, Atom and Nexa each take the brief, do their part and say what they did.
    [0, 1, 2].forEach((index) => {
      const agent = agents[index];
      const group = agentGroups[index];
      const target = chestOf(index, layout.revealScale);
      const color = new THREE.Color(agent.accent);
      timeline
        .call(() => {
          group.visible = true;
          setCaption(index);
          setStageIndex(agent.stage);
          setStatus(agent.status, agent.accent);
        })
        .to(group.scale, { x: layout.revealScale, y: layout.revealScale, z: layout.revealScale, duration: 0.75 })
        .to(group.position, {
          x: layout.revealPositions[index].x,
          y: layout.revealPositions[index].y,
          z: layout.revealPositions[index].z,
          duration: 0.95,
        }, "<")
        .to(group.rotation, { y: (index - 1) * -0.08, duration: 0.95 }, "<")
        .to(camera.position, { x: (index - 1) * 0.16, y: layout.cameraY, z: layout.introCameraZ, duration: 0.75 }, "<")
        .to(packet.group.position, { x: target.x, y: target.y, z: target.z, duration: 0.8, ease: "power2.inOut" }, "<0.1")
        .to(packetColor, { r: color.r, g: color.g, b: color.b, duration: 0.6, onUpdate: applyPacketColor }, "<")
        .to(captionRef.current, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, "-=0.3")
        .to(tagRefs.current[index], { opacity: 1, duration: 0.25 }, "<")
        .to({}, { duration: 1.05 })
        .to(captionRef.current, { opacity: 0, y: 8, duration: 0.2, ease: "power2.inOut" })
        .to(tagRefs.current[index], { opacity: 0, duration: 0.2 }, "<");
    });

    // 4. Sage and Lumi launch and test it together.
    const sageTarget = chestOf(3, layout.pairScale);
    const lumiTarget = chestOf(4, layout.pairScale);
    const sageColor = new THREE.Color(agents[3].accent);
    const lumiColor = new THREE.Color(agents[4].accent);
    timeline
      .call(() => {
        agentGroups[3].visible = true;
        agentGroups[4].visible = true;
        setCaption("pair");
        setStageIndex(agents[3].stage);
        setStatus(agents[3].status, agents[3].accent);
      })
      .to([agentGroups[3].scale, agentGroups[4].scale], {
        x: layout.pairScale,
        y: layout.pairScale,
        z: layout.pairScale,
        duration: 0.72,
        stagger: 0.08,
      })
      .to([agentGroups[3].position, agentGroups[4].position], {
        x: (index) => layout.revealPositions[index === 0 ? 3 : 4].x,
        y: (index) => layout.revealPositions[index === 0 ? 3 : 4].y,
        z: (index) => layout.revealPositions[index === 0 ? 3 : 4].z,
        duration: 0.92,
        stagger: 0.08,
      }, "<")
      .to([agentGroups[3].rotation, agentGroups[4].rotation], { y: 0, duration: 0.92 }, "<")
      .to(camera.position, { x: 0, duration: 0.75 }, "<")
      .to(packet.group.position, { x: sageTarget.x, y: sageTarget.y, z: sageTarget.z, duration: 0.6, ease: "power2.inOut" }, "<0.1")
      .to(packetColor, { r: sageColor.r, g: sageColor.g, b: sageColor.b, duration: 0.5, onUpdate: applyPacketColor }, "<")
      .to(captionRef.current, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, "-=0.2")
      .to([tagRefs.current[3], tagRefs.current[4]], { opacity: 1, duration: 0.25 }, "<")
      .to(packet.group.position, { x: lumiTarget.x, y: lumiTarget.y, z: lumiTarget.z, duration: 0.85, ease: "power2.inOut" }, "+=0.2")
      .to(packetColor, { r: lumiColor.r, g: lumiColor.g, b: lumiColor.b, duration: 0.6, onUpdate: applyPacketColor }, "<")
      .to({}, { duration: 0.75 })
      .to(captionRef.current, { opacity: 0, y: 8, duration: 0.22, ease: "power2.inOut" })
      .to(tags(), { opacity: 0, duration: 0.22 }, "<");

    // 5. The team assembles, the brief lands in the core, and the result counts up.
    const counter = { value: 0 };
    timeline
      .call(() => {
        setCaption("none");
        setStageIndex(5);
        setStatus("Solved", "#B7F7D1");
      })
      .to(agentGroups.map((group) => group.position), {
        x: (index) => layout.teamPositions[index].x,
        y: (index) => layout.teamPositions[index].y,
        z: (index) => layout.teamPositions[index].z,
        duration: 1.05,
        stagger: 0.04,
        ease: "power2.inOut",
      })
      .to(agentGroups.map((group) => group.scale), {
        x: layout.teamScale,
        y: layout.teamScale,
        z: layout.teamScale,
        duration: 0.95,
        stagger: 0.035,
      }, "<")
      .to(agentGroups.map((group) => group.rotation), {
        y: (index) => (index - 2) * -0.08,
        duration: 0.95,
        stagger: 0.035,
      }, "<")
      .to(camera.position, { x: 0, y: layout.cameraY + 0.06, z: layout.finalCameraZ, duration: 0.9 }, "<")
      .to(packet.group.position, { x: core.position.x, y: core.position.y, z: core.position.z, duration: 0.9, ease: "power2.inOut" }, "<")
      .to(packetColor, { r: 1, g: 1, b: 1, duration: 0.6, onUpdate: applyPacketColor }, "<")
      .to(headerRef.current, { opacity: 0, y: -10, duration: 0.4 }, "<0.3")
      .to(progressRef.current, { opacity: 0, duration: 0.4 }, "<")
      .to(coreMaterial, { opacity: 0.9, duration: 0.52 }, "-=0.3")
      .to(core.scale, { x: 1.2, y: 1.2, z: 1.2, duration: 0.52, ease: "back.out(1.7)" }, "<")
      .to(packet.group.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4, ease: "power2.in" }, "<")
      .to(trailMaterial, { opacity: 0, duration: 0.4 }, "<")
      .to(lineMaterials, { opacity: 0.68, duration: 0.45, stagger: 0.04 }, "-=0.28")
      .to(logoRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.72, ease: "power2.out" }, "-=0.2")
      .to(finalRef.current, { opacity: 1, y: 0, duration: 0.65 }, "-=0.5")
      .to(counter, {
        value: RESULT.value,
        duration: 1.1,
        ease: "power2.out",
        onUpdate: () => {
          if (resultNumberRef.current) resultNumberRef.current.textContent = String(Math.round(counter.value));
        },
      }, "<0.1")
      .to({}, { duration: 1.6 });

    const debugWindow = window as Window & { __exilenceIntro?: { seek: (time: number) => void; duration: number } };
    if (isDebug) {
      debugWindow.__exilenceIntro = {
        seek: (time: number) => {
          timeline.seek(time, false);
        },
        duration: timeline.duration(),
      };
    }

    cleanupRef.current = () => {
      if (disposed) return;
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      disposeObject(scene);
      glowTexture?.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      coreMaterial.dispose();
      trailGeometry.dispose();
      trailMaterial.dispose();
      renderer.dispose();
      if (isDebug) delete debugWindow.__exilenceIntro;
    };

    return () => {
      timeline.kill();
      cleanupRef.current?.();
      cleanupRef.current = null;
      document.documentElement.classList.remove("ai-team-intro-active");
    };
  }, [finishIntro, isVisible]);

  const captionCard = (agent: AgentConfig, compact = false) => (
    <div
      key={agent.name}
      className={`relative flex flex-col rounded-[1.6rem] border-[2.5px] border-[#111318] bg-white text-[#090A0C] ${
        compact ? "gap-2 px-5 py-3 sm:flex-row sm:items-center sm:gap-5" : "gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:gap-5 sm:px-6 sm:py-4"
      }`}
      style={{
        boxShadow: `0 18px 50px rgba(0,0,0,0.34), 0 0 0 3px ${agent.accent}44, 0 0 38px ${agent.accent}30`,
      }}
    >
      <div className={compact ? "min-w-0 sm:w-[11rem] sm:shrink-0" : "min-w-0 sm:w-[12.5rem] sm:shrink-0"}>
        <div className="mb-1 flex items-center gap-2.5">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full shadow-[0_0_18px_currentColor]"
            style={{ color: agent.accent, backgroundColor: agent.accent }}
          />
          <p className="text-base font-black leading-none text-[#090A0C] sm:text-lg">{agent.name}</p>
          <span className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-[#4E5662]">{agent.role}</span>
        </div>
        <p className="text-sm font-semibold leading-snug text-[#111318]">{agent.line}</p>
      </div>
      <div className="min-w-0 flex-1">
        <AgentVisual index={agents.indexOf(agent)} ink={agent.ink} />
      </div>
    </div>
  );

  const introOverlay = (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[10000] min-h-screen overflow-hidden bg-[#050607] text-white"
      aria-label="Exilence intro: our AI team solving a client problem"
    >
      <style>{INTRO_VISUAL_CSS}</style>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.055),transparent_52%),linear-gradient(180deg,rgba(5,6,7,0.03)_0%,rgba(5,6,7,0.56)_100%)]" />

      <button
        type="button"
        onClick={() => finishIntro()}
        className="absolute right-4 top-4 z-30 rounded-full border border-white/15 bg-black/30 px-4 py-2 text-xs font-medium text-white/68 backdrop-blur-md transition hover:border-white/35 hover:text-white sm:right-6 sm:top-6"
      >
        Skip
      </button>

      {/* The client brief, centre screen while it types in. */}
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-5">
        <div
          ref={briefRef}
          className="w-full max-w-[34rem] rounded-[1.75rem] border border-white/12 bg-[#0B0D10]/90 p-6 shadow-[0_30px_80px_rgba(0,0,0,0.55),0_0_60px_rgba(89,255,241,0.08)] backdrop-blur-md sm:p-8"
        >
          <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white/52">
            <span className="h-2 w-2 rounded-full bg-[#59FFF1] shadow-[0_0_18px_rgba(89,255,241,0.9)]" />
            {BRIEF.label}
          </div>
          <p className="mt-4 min-h-[2.6em] text-[clamp(1.5rem,3.4vw,2.35rem)] font-semibold leading-[1.15] text-white">
            "<span ref={briefTextRef} />
            <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.15em] animate-pulse bg-[#59FFF1]" />"
          </p>
          <BriefInbox rowsRef={inboxRowsRef} countRef={inboxCountRef} />
          <p ref={briefHandoffRef} className="mt-4 flex items-center gap-2 text-sm text-white/55">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/70" />
            {BRIEF.handoff}
          </p>
        </div>
      </div>

      {/* Top-left: the brief being worked on and who has it now. */}
      <div ref={headerRef} className="absolute left-4 top-5 z-10 max-w-[calc(100vw-7rem)] sm:left-8 sm:top-8">
        <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white/52">
          <span className="h-2 w-2 rounded-full bg-[#B7F7D1] shadow-[0_0_18px_rgba(183,247,209,0.9)]" />
          Live client brief
        </div>
        <h2 className="mt-3 max-w-[20rem] text-[clamp(1.25rem,2.7vw,2.25rem)] font-semibold leading-[0.98] text-white">
          {BRIEF.short}
        </h2>
        <p className="mt-3 flex items-center gap-2 text-xs text-white/60 sm:text-sm">
          <span ref={statusDotRef} className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-white shadow-[0_0_14px_currentColor]" />
          <span ref={statusRef} />
        </p>
      </div>

      {/* Name tags above the agents who are speaking. */}
      {agents.map((agent, index) => (
        <div
          key={agent.name}
          ref={(node) => {
            tagRefs.current[index] = node;
          }}
          className="pointer-events-none absolute left-0 top-0 z-10 flex items-center gap-2 whitespace-nowrap rounded-full border bg-black/55 px-3 py-1.5 text-xs font-semibold text-white opacity-0 backdrop-blur-md will-change-transform"
          style={{ borderColor: `${agent.accent}88`, boxShadow: `0 0 22px ${agent.accent}33` }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: agent.accent }} />
          {agent.name}
        </div>
      ))}

      {/* Bottom: what the agent did, then the stage progress. */}
      <div
        ref={captionRef}
        aria-live="polite"
        className="pointer-events-none absolute inset-x-4 bottom-20 z-20 mx-auto flex max-w-[42rem] flex-col gap-2.5 sm:bottom-24"
      >
        {caption === "pair" ? (
          <>
            {captionCard(agents[3], true)}
            {captionCard(agents[4], true)}
          </>
        ) : captionAgent ? (
          captionCard(captionAgent)
        ) : null}
      </div>

      <div
        ref={progressRef}
        className="pointer-events-none absolute inset-x-4 bottom-6 z-20 mx-auto grid max-w-[44rem] grid-cols-6 gap-1.5 sm:bottom-8 sm:gap-2"
      >
        {STAGES.map((label, index) => (
          <div key={label} className="min-w-0">
            <div className="h-[3px] overflow-hidden rounded-full bg-white/12">
              <div
                className="h-full rounded-full bg-white transition-[width] duration-700 ease-out"
                style={{ width: index <= stageIndex ? "100%" : "0%" }}
              />
            </div>
            <p
              className={`mt-2 truncate text-[8px] font-semibold uppercase tracking-[0.06em] sm:tracking-[0.14em] transition-colors duration-500 sm:text-[10px] ${
                index === stageIndex ? "text-white" : index < stageIndex ? "text-white/55" : "text-white/28"
              }`}
            >
              {label}
            </p>
          </div>
        ))}
      </div>

      <div
        ref={logoRef}
        className="pointer-events-none absolute inset-x-0 top-8 z-10 mx-auto flex justify-center sm:top-10"
      >
        <img
          src="/logo.png"
          alt="EXILENCE"
          className="h-auto w-[min(13rem,42vw)] object-contain opacity-90 drop-shadow-[0_0_28px_rgba(255,255,255,0.2)]"
        />
      </div>

      <div
        ref={finalRef}
        className="pointer-events-none absolute inset-x-4 bottom-8 z-10 mx-auto max-w-4xl text-center sm:bottom-10"
      >
        <p className="text-xs font-medium uppercase tracking-[0.24em] text-white/48">Result</p>
        <p className="mt-3 text-[clamp(2rem,5vw,4.7rem)] font-semibold leading-[0.92] text-white">
          <span ref={resultNumberRef}>0</span>
          {RESULT.suffix}
        </p>
        {stageIndex >= 5 ? <ResultBars /> : null}
        <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-white/35">{RESULT.note}</p>
      </div>
    </div>
  );

  return (
    hasMounted && isVisible && portalTarget ? createPortal(introOverlay, portalTarget) : null
  );
}
