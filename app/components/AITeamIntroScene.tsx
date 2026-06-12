"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import * as THREE from "three";

const ASSET_VERSION = "final-agents-v3";

type AgentConfig = {
  name: string;
  role: string;
  line: string;
  source: string;
  accent: string;
  asset: string;
  aspect: number;
};

type ActiveSpeech = number | -1;

const agents: AgentConfig[] = [
  {
    name: "Aurora",
    role: "Research Analyst",
    line: "I research markets and customer signals before the team moves.",
    source: "Research layer",
    accent: "#FFD984",
    asset: "/agents/final/aurora-final.png",
    aspect: 760 / 1500,
  },
  {
    name: "Atom",
    role: "System Architect",
    line: "I turn strategy into clean systems, workflows, and architecture.",
    source: "System map",
    accent: "#59FFF1",
    asset: "/agents/final/atom-final.png",
    aspect: 760 / 1500,
  },
  {
    name: "Nexa",
    role: "Developer",
    line: "I build the product interface, logic, and automations.",
    source: "Build engine",
    accent: "#F06BFF",
    asset: "/agents/final/nexa-final.png",
    aspect: 760 / 1500,
  },
  {
    name: "Sage",
    role: "Marketer",
    line: "I shape positioning, campaigns, and growth experiments.",
    source: "Growth voice",
    accent: "#B896FF",
    asset: "/agents/final/sage-final.png",
    aspect: 760 / 1500,
  },
  {
    name: "Lumi",
    role: "Tester",
    line: "I test flows, catch edge cases, and keep releases ready.",
    source: "QA signal",
    accent: "#66D8FF",
    asset: "/agents/final/lumi-final.png",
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
  const revealScale = isMobile ? 0.54 : isVeryShort ? 0.66 : isCompactDesktop ? 0.72 : isShort ? 0.78 : 0.84;
  const pairScale = isMobile ? 0.5 : isVeryShort ? 0.58 : isCompactDesktop ? 0.64 : isShort ? 0.68 : 0.74;
  const teamScale = isMobile ? 0.38 : isVeryShort ? 0.46 : isCompactDesktop ? 0.52 : isShort ? 0.56 : 0.62;
  const revealSpread = isMobile ? 1.05 : isCompactDesktop ? 1.62 : isShort ? 1.82 : 2.1;
  const edgeSpread = isMobile ? 1.72 : isCompactDesktop ? 2.38 : isShort ? 2.74 : 3.24;
  const teamStep = isMobile ? 0.78 : isCompactDesktop ? 1.08 : isShort ? 1.2 : 1.38;
  const teamEdge = isMobile ? 1.56 : isCompactDesktop ? 2.08 : isShort ? 2.42 : 2.76;
  const revealY = isMobile ? -0.38 : isVeryShort ? -0.24 : isShort ? -0.32 : -0.34;
  const teamY = isMobile ? -0.34 : isVeryShort ? -0.22 : isShort ? -0.28 : -0.28;

  return {
    cameraY: isMobile ? 0.96 : isVeryShort ? 0.94 : 1.02,
    introCameraZ: isMobile ? 11.8 : isVeryShort ? 11.5 : isCompactDesktop ? 11.2 : isShort ? 10.45 : 9.75,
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

function createAgentPlane(agent: AgentConfig, texture: THREE.Texture, glowTexture: THREE.Texture | null) {
  const group = new THREE.Group();
  const height = 4.24;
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

  if (glowTexture) {
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(width * 2.6, height * 1.05),
      new THREE.MeshBasicMaterial({
        map: glowTexture,
        color: agent.accent,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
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
  group.userData.glowMaterial = group.children[1] instanceof THREE.Mesh ? group.children[1].material : null;
  group.visible = false;
  group.scale.setScalar(0.78);
  return group;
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

type AITeamIntroSceneProps = {
  onComplete?: () => void;
};

export default function AITeamIntroScene({ onComplete }: AITeamIntroSceneProps) {
  const [hasMounted, setHasMounted] = useState(false);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [activeSpeech, setActiveSpeech] = useState<ActiveSpeech>(0);
  const [isPairSpeechVisible, setIsPairSpeechVisible] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const pairHudRefs = useRef<(HTMLDivElement | null)[]>([]);
  const logoRef = useRef<HTMLDivElement>(null);
  const finalRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const activeSpeechRef = useRef<ActiveSpeech>(0);
  const pairSpeechVisibleRef = useRef(false);

  const activeAgent = useMemo(() => {
    if (typeof activeSpeech !== "number" || activeSpeech < 0) return null;
    return agents[activeSpeech] ?? null;
  }, [activeSpeech]);

  const speechAccent = activeAgent?.accent;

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

    const clock = new THREE.Clock();
    const projectToScreen = (point: THREE.Vector3) => {
      const projected = point.clone().project(camera);
      return {
        x: (projected.x * 0.5 + 0.5) * window.innerWidth,
        y: (-projected.y * 0.5 + 0.5) * window.innerHeight,
      };
    };
    const positionSpeechBubble = (speech: HTMLDivElement, index: number, mode: "single" | "pair", order = 0) => {
      const group = agentGroups[index];
      if (!group?.visible) return;

      const width = window.innerWidth;
      const height = window.innerHeight;
      const isMobile = width < 700;
      const usesBottomTail = mode === "pair" || isMobile;
      const side = usesBottomTail ? 0 : index === 2 || index === 4 ? -1 : 1;
      const bubbleWidth = speech.offsetWidth || Math.min(320, width - 32);
      const bubbleHeight = speech.offsetHeight || 150;
      const margin = isMobile ? 14 : 22;
      const topSafeArea = isMobile ? 78 : mode === "pair" ? 74 : 58;
      const anchorLocal = new THREE.Vector3(
        side === 0 ? 0 : side * 1.34,
        usesBottomTail ? (isMobile ? 3.78 : 3.48) : 2.7,
        0.06
      );
      const tailLocal = new THREE.Vector3(
        side === 0 ? 0 : side * 0.42,
        usesBottomTail ? (isMobile ? 3.34 : 3.08) : 2.48,
        0.08
      );
      const anchor = projectToScreen(group.localToWorld(anchorLocal.clone()));
      const tail = projectToScreen(group.localToWorld(tailLocal.clone()));

      let x = anchor.x - bubbleWidth / 2;
      let y = anchor.y - bubbleHeight - 18;

      if (side > 0) {
        x = anchor.x + 18;
        y = anchor.y - bubbleHeight * 0.48;
      } else if (side < 0) {
        x = anchor.x - bubbleWidth - 18;
        y = anchor.y - bubbleHeight * 0.48;
      }

      if (mode === "pair" && isMobile) {
        y += order * (bubbleHeight + 10);
      }

      x = clamp(x, margin, width - bubbleWidth - margin);
      y = clamp(y, topSafeArea, height - bubbleHeight - margin);

      speech.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
      speech.style.setProperty("--tail-x", `${Math.round(clamp(tail.x - x, 34, bubbleWidth - 34))}px`);
      speech.style.setProperty("--tail-y", `${Math.round(clamp(tail.y - y, 34, bubbleHeight - 34))}px`);
    };
    const updateSpeechPosition = () => {
      camera.updateMatrixWorld();
      scene.updateMatrixWorld();

      if (pairSpeechVisibleRef.current) {
        pairHudRefs.current.forEach((speech, order) => {
          if (speech) positionSpeechBubble(speech, order === 0 ? 3 : 4, "pair", order);
        });
        return;
      }

      const target = activeSpeechRef.current;
      if (target === -1) return;

      const speech = hudRef.current;
      if (!speech) return;
      positionSpeechBubble(speech, target, "single");
    };
    const render = () => {
      const elapsed = clock.getElapsedTime();
      particles.rotation.y = elapsed * 0.018;
      grid.rotation.z = Math.sin(elapsed * 0.12) * 0.01;
      core.rotation.x = elapsed * 0.95;
      core.rotation.y = elapsed * 1.15;

      agentGroups.forEach((group, index) => {
        if (!group.visible) return;
        group.rotation.z = Math.sin(elapsed * 1.1 + index) * 0.012;
      });

      updateSpeechPosition();
      renderer.render(scene, camera);
      if (!disposed) frameId = window.requestAnimationFrame(render);
    };
    render();

    const getPairSpeechElements = () =>
      pairHudRefs.current.filter((element): element is HTMLDivElement => Boolean(element));

    gsap.set(hudRef.current, { opacity: 0 });
    gsap.set(getPairSpeechElements(), { opacity: 0 });
    gsap.set(logoRef.current, { opacity: 0, y: -14, scale: 0.94 });
    gsap.set(finalRef.current, { opacity: 0, y: 18 });
    gsap.set(overlay, { opacity: 1 });

    const timeline = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: () => {
        gsap.to(overlay, {
          opacity: 0,
          duration: 0.7,
          ease: "power2.inOut",
          onComplete: () => finishIntro(),
        });
      },
    });
    timelineRef.current = timeline;

    const setActiveAgent = (target: ActiveSpeech) => {
      pairSpeechVisibleRef.current = false;
      setIsPairSpeechVisible(false);
      activeSpeechRef.current = target;
      setActiveSpeech(target);
    };
    const setPairSpeechVisible = (visible: boolean) => {
      pairSpeechVisibleRef.current = visible;
      setIsPairSpeechVisible(visible);
      if (visible) {
        activeSpeechRef.current = -1;
        setActiveSpeech(-1);
      }
    };

    [0, 1, 2].forEach((index) => {
      const group = agentGroups[index];
      timeline
        .call(() => {
          group.visible = true;
          setActiveAgent(index);
        })
        .to(hudRef.current, { opacity: 1, duration: 0.28, ease: "power2.out" }, ">")
        .to(group.scale, { x: layout.revealScale, y: layout.revealScale, z: layout.revealScale, duration: 0.75 }, "<")
        .to(group.position, {
          x: layout.revealPositions[index].x,
          y: layout.revealPositions[index].y,
          z: layout.revealPositions[index].z,
          duration: 0.95,
        }, "<")
        .to(group.rotation, { y: (index - 1) * -0.08, duration: 0.95 }, "<")
        .to(camera.position, { x: (index - 1) * 0.16, y: layout.cameraY, z: layout.introCameraZ, duration: 0.75 }, "<")
        .to({}, { duration: 0.45 })
        .to(hudRef.current, { opacity: 0, duration: 0.22, ease: "power2.inOut" });
    });

    timeline
      .call(() => {
        agentGroups[3].visible = true;
        agentGroups[4].visible = true;
        setPairSpeechVisible(true);
      })
      .to(getPairSpeechElements(), { opacity: 1, duration: 0.28, ease: "power2.out", stagger: 0.04 }, ">")
      .to([agentGroups[3].scale, agentGroups[4].scale], {
        x: layout.pairScale,
        y: layout.pairScale,
        z: layout.pairScale,
        duration: 0.72,
        stagger: 0.08,
      }, "<")
      .to([agentGroups[3].position, agentGroups[4].position], {
        x: (index) => layout.revealPositions[index === 0 ? 3 : 4].x,
        y: (index) => layout.revealPositions[index === 0 ? 3 : 4].y,
        z: (index) => layout.revealPositions[index === 0 ? 3 : 4].z,
        duration: 0.92,
        stagger: 0.08,
      }, "<")
      .to([agentGroups[3].rotation, agentGroups[4].rotation], { y: 0, duration: 0.92 }, "<")
      .to({}, { duration: 0.75 })
      .to(getPairSpeechElements(), { opacity: 0, duration: 0.22, ease: "power2.inOut", stagger: 0.03 })
      .call(() => {
        setPairSpeechVisible(false);
        setActiveAgent(-1);
      })
      .to(headerRef.current, { opacity: 0, y: 20, duration: 0.42 }, "<")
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
      .to(agentGroups.map((group, index) => group.rotation), {
        y: (index) => (index - 2) * -0.08,
        duration: 0.95,
        stagger: 0.035,
      }, "<")
      .to(camera.position, { x: 0, y: layout.cameraY + 0.06, z: layout.finalCameraZ, duration: 0.9 }, "<")
      .to(coreMaterial, { opacity: 0.9, duration: 0.52 }, "-=0.3")
      .to(core.scale, { x: 1.2, y: 1.2, z: 1.2, duration: 0.52, ease: "back.out(1.7)" }, "<")
      .to(lineMaterials, { opacity: 0.68, duration: 0.45, stagger: 0.04 }, "-=0.28")
      .to(logoRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.72, ease: "power2.out" }, "-=0.2")
      .to(finalRef.current, { opacity: 1, y: 0, duration: 0.65 }, "-=0.22")
      .to({}, { duration: 2.1 });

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
      renderer.dispose();
    };

    return () => {
      timeline.kill();
      cleanupRef.current?.();
      cleanupRef.current = null;
      document.documentElement.classList.remove("ai-team-intro-active");
    };
  }, [finishIntro, isVisible]);

  const bubbleSide = activeSpeech === 2 || activeSpeech === 4 ? "left" : "right";

  const introOverlay = (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[10000] min-h-screen overflow-hidden bg-[#050607] text-white"
      aria-label="Exilence AI team intro"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.055),transparent_52%),linear-gradient(180deg,rgba(5,6,7,0.03)_0%,rgba(5,6,7,0.56)_100%)]" />

      <button
        type="button"
        onClick={() => finishIntro()}
        className="absolute right-4 top-4 z-20 rounded-full border border-white/15 bg-black/30 px-4 py-2 text-xs font-medium text-white/68 backdrop-blur-md transition hover:border-white/35 hover:text-white sm:right-6 sm:top-6"
      >
        Skip
      </button>

      <div ref={headerRef} className="absolute left-4 top-5 z-10 sm:left-8 sm:top-8">
        <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white/52">
          <span className="h-2 w-2 rounded-full bg-[#B7F7D1] shadow-[0_0_18px_rgba(183,247,209,0.9)]" />
          AI team assembly
        </div>
        <h2 className="mt-3 max-w-[18rem] text-[clamp(1.25rem,2.7vw,2.25rem)] font-semibold leading-[0.98] text-white">
          Your agents are coming online.
        </h2>
      </div>

      <div
        ref={hudRef}
        data-agent-speech
        className={`pointer-events-none absolute left-0 top-0 z-20 w-[min(21rem,calc(100vw-1.75rem))] opacity-0 will-change-transform ${
          isPairSpeechVisible ? "hidden" : ""
        }`}
      >
        <div
          className="relative overflow-visible rounded-[2rem] border-[2.5px] border-[#111318] bg-white px-5 py-4 text-[#090A0C] shadow-[0_18px_50px_rgba(0,0,0,0.34)]"
          style={{
            boxShadow: speechAccent
              ? `0 18px 50px rgba(0,0,0,0.34), 0 0 0 3px ${speechAccent}44, 0 0 38px ${speechAccent}30`
              : undefined,
          }}
        >
          <span
            className="absolute -bottom-3 h-7 w-7 -translate-x-1/2 rotate-45 border-b-[2.5px] border-r-[2.5px] border-[#111318] bg-white sm:hidden"
            style={{
              left: "var(--tail-x, 50%)",
              boxShadow: speechAccent ? `8px 8px 20px ${speechAccent}22` : undefined,
            }}
          />
          <span
            className={`absolute top-1/2 hidden h-7 w-7 -translate-y-1/2 rotate-45 border-[#111318] bg-white sm:block ${
              bubbleSide === "left"
                ? "-right-3 border-r-[2.5px] border-t-[2.5px]"
                : "-left-3 border-b-[2.5px] border-l-[2.5px]"
            }`}
            style={{
              top: "var(--tail-y, 50%)",
              boxShadow: speechAccent ? `8px 8px 20px ${speechAccent}22` : undefined,
            }}
          />
          {activeAgent ? (
            <>
              <div className="mb-2 flex items-start justify-between gap-4">
                <p className="text-lg font-black leading-none tracking-normal text-[#090A0C] sm:text-xl">
                  {activeAgent.name}
                  <span className="ml-2 align-middle text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#4E5662]">
                    {activeAgent.role}
                  </span>
                </p>
                <span
                  className="h-3 w-3 rounded-full shadow-[0_0_24px_currentColor]"
                  style={{ color: activeAgent.accent, backgroundColor: activeAgent.accent }}
                />
              </div>
              <p className="relative z-10 text-sm font-semibold leading-6 text-[#111318] sm:text-base">
                "{activeAgent.line}"
              </p>
            </>
          ) : (
            <p className="text-base font-semibold leading-6 text-[#111318]">
              Five specialist AI agents are syncing into one operating team.
            </p>
          )}
        </div>
      </div>

      {[agents[3], agents[4]].map((agent, order) => (
        <div
          key={agent.name}
          ref={(node) => {
            pairHudRefs.current[order] = node;
          }}
          data-agent-pair-speech={agent.name}
          className="pointer-events-none absolute left-0 top-0 z-20 w-[min(17rem,calc(100vw-1.75rem))] opacity-0 will-change-transform sm:w-[min(18rem,calc(50vw-2rem))]"
        >
          <div
            className="relative overflow-visible rounded-[2rem] border-[2.5px] border-[#111318] bg-white px-5 py-4 text-[#090A0C] shadow-[0_18px_50px_rgba(0,0,0,0.34)]"
            style={{
              boxShadow: `0 18px 50px rgba(0,0,0,0.34), 0 0 0 3px ${agent.accent}44, 0 0 38px ${agent.accent}30`,
            }}
          >
            <span
              className="absolute -bottom-3 h-7 w-7 -translate-x-1/2 rotate-45 border-b-[2.5px] border-r-[2.5px] border-[#111318] bg-white"
              style={{
                left: "var(--tail-x, 50%)",
                boxShadow: `8px 8px 20px ${agent.accent}22`,
              }}
            />
            <div className="mb-2 flex items-start justify-between gap-4">
              <p className="text-lg font-black leading-none tracking-normal text-[#090A0C] sm:text-xl">
                {agent.name}
                <span className="ml-2 align-middle text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#4E5662]">
                  {agent.role}
                </span>
              </p>
              <span
                className="h-3 w-3 rounded-full shadow-[0_0_24px_currentColor]"
                style={{ color: agent.accent, backgroundColor: agent.accent }}
              />
            </div>
            <p className="relative z-10 text-sm font-semibold leading-6 text-[#111318] sm:text-base">
              "{agent.line}"
            </p>
          </div>
        </div>
      ))}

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
        <p className="text-xs font-medium uppercase tracking-[0.24em] text-white/48">Agents assembled</p>
        <p className="mt-3 text-[clamp(2rem,5vw,4.7rem)] font-semibold leading-[0.92] text-white">
          We are your next AI team.
        </p>
      </div>
    </div>
  );

  return (
    hasMounted && isVisible && portalTarget ? createPortal(introOverlay, portalTarget) : null
  );
}
