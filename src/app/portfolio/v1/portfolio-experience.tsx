"use client";

import type { CSSProperties, MouseEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Float, Html, RoundedBox } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { BatteryMedium, Folder, Menu, Search, Wifi, X } from "lucide-react";
import * as THREE from "three";

import { cn } from "cn";

gsap.registerPlugin(ScrollTrigger);

const desktopItems = [
  ["PORTFOLIO.app", "Open gateway"],
  ["PROJECTS", "Product worlds"],
  ["STACK", "Tools and systems"],
  ["NOTES", "Process notes"],
  ["LAB", "Experiments"],
] as const;

const portfolioProjects = [
  ["Marketplace Platform", "Mini commerce world"],
  ["Mobile Finance App", "Enter device"],
  ["SaaS Operations", "Dashboard studio"],
] as const;

function clamp(value: number, min = 0, max = 1) {
  return Math.min(Math.max(value, min), max);
}

function segment(progress: number, start: number, end: number) {
  return clamp((progress - start) / (end - start));
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

function useScrollTimeline(reducedMotion: boolean) {
  const [progress, setProgress] = useState(reducedMotion ? 0.72 : 0);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 0.85,
      wheelMultiplier: 1.15,
      touchMultiplier: 1.25,
      smoothWheel: true,
    });

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    const trigger = ScrollTrigger.create({
      trigger: ".studio-scroll",
      start: "top top",
      end: "bottom bottom",
      scrub: 0.25,
      onUpdate: (self) => setProgress(self.progress),
    });

    lenis.on("scroll", ScrollTrigger.update);
    ScrollTrigger.refresh();

    return () => {
      trigger.kill();
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, [reducedMotion]);

  return reducedMotion ? 0.72 : progress;
}

function CameraRig({ progress, pointer }: { progress: number; pointer: { x: number; y: number } }) {
  const { camera } = useThree();
  const cameraTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const desk = segment(progress, 0.05, 0.38);
    const monitor = segment(progress, 0.32, 0.72);
    const enter = segment(progress, 0.62, 0.82);

    const start = new THREE.Vector3(6.7, 4.5, 8.2);
    const deskPos = new THREE.Vector3(3.2, 2.75, 4.5);
    const screenPos = new THREE.Vector3(0.25, 1.9, 2.05);
    const insideScreen = new THREE.Vector3(0.03, 1.82, 0.58);

    const nextPosition = start.clone();
    nextPosition.lerp(deskPos, desk);
    nextPosition.lerp(screenPos, monitor);
    nextPosition.lerp(insideScreen, enter);
    nextPosition.x += pointer.x * 0.16 * (1 - enter);
    nextPosition.y += pointer.y * 0.08 * (1 - enter);
    camera.position.copy(nextPosition);

    cameraTarget.set(0, 1.25 + monitor * 0.35, 0.15);
    camera.lookAt(cameraTarget);
  });

  return null;
}

function Matte({
  color,
  roughness = 0.72,
  metalness = 0.02,
}: {
  color: string;
  roughness?: number;
  metalness?: number;
}) {
  return <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />;
}

function DeskObject({
  position,
  scale,
  color,
  rotation,
}: {
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
  rotation?: [number, number, number];
}) {
  return (
    <RoundedBox args={scale} radius={0.055} smoothness={8} position={position} rotation={rotation}>
      <Matte color={color} />
    </RoundedBox>
  );
}

function Keyboard() {
  const keys = Array.from({ length: 28 });

  return (
    <group position={[-0.35, 0.82, 2.18]} rotation={[0, -0.03, 0]}>
      <RoundedBox args={[1.78, 0.09, 0.54]} radius={0.06} smoothness={8}>
        <Matte color="#d9d0c1" roughness={0.66} />
      </RoundedBox>
      {keys.map((_, index) => {
        const col = index % 7;
        const row = Math.floor(index / 7);
        return (
          <RoundedBox
            key={index}
            args={[0.16, 0.025, 0.085]}
            radius={0.018}
            smoothness={5}
            position={[-0.66 + col * 0.22, 0.062, -0.18 + row * 0.12]}
          >
            <Matte color={index % 5 === 0 ? "#b8a38e" : "#f6efe3"} roughness={0.7} />
          </RoundedBox>
        );
      })}
    </group>
  );
}

function Plant({ progress }: { progress: number }) {
  return (
    <Float speed={1.2} rotationIntensity={0.04} floatIntensity={0.05}>
      <group position={[-3.0, 1.12, 1.42]} rotation={[0, 0.14, 0]}>
        <RoundedBox args={[0.58, 0.48, 0.58]} radius={0.08} smoothness={8} position={[0, -0.18, 0]}>
          <Matte color="#bb704d" roughness={0.78} />
        </RoundedBox>
        {Array.from({ length: 8 }).map((_, index) => (
          <mesh
            key={index}
            position={[Math.sin(index) * 0.16, 0.2 + (index % 3) * 0.08, Math.cos(index * 1.7) * 0.14]}
            rotation={[0.3 + progress * 0.08, index * 0.74, 0.55]}
          >
            <capsuleGeometry args={[0.045, 0.42, 5, 8]} />
            <meshStandardMaterial color={index % 2 ? "#4f8a67" : "#6aa57d"} roughness={0.74} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

function MugSteam() {
  return (
    <group position={[2.75, 1.12, 1.85]}>
      <RoundedBox args={[0.36, 0.34, 0.36]} radius={0.07} smoothness={10}>
        <Matte color="#f0dfcb" roughness={0.58} />
      </RoundedBox>
      <mesh position={[0, 0.2, 0]}>
        <torusGeometry args={[0.14, 0.018, 8, 22]} />
        <meshStandardMaterial color="#c58b5f" roughness={0.55} />
      </mesh>
      {Array.from({ length: 3 }).map((_, index) => (
        <mesh key={index} position={[-0.09 + index * 0.09, 0.42, 0]} rotation={[0.3, 0, 0]}>
          <capsuleGeometry args={[0.01, 0.45, 4, 8]} />
          <meshBasicMaterial color="#fff4df" transparent opacity={0.25} />
        </mesh>
      ))}
    </group>
  );
}

function MonitorContent({ progress }: { progress: number }) {
  const enter = segment(progress, 0.62, 0.82);
  const open = segment(progress, 0.78, 0.96);

  return (
    <group position={[0, 1.65, 0.73]}>
      <Html transform distanceFactor={1.38} occlude="blending">
        <div
          className="monitor-html"
          style={
            {
              "--screen-enter": enter,
              "--app-open": open,
            } as CSSProperties
          }
        >
          <div className="mini-bar">
            <span>ALEX / DEV STUDIO</span>
            <span>10:24</span>
          </div>
          <div className="mini-wallpaper">
            <div className="mini-widget">
              <p>WEB + MOBILE</p>
              <strong>Design. Build. Ship.</strong>
            </div>
            <div className="mini-terminal">
              <span>next build</span>
              <span>flutter run</span>
              <span>api/status 200</span>
            </div>
          </div>
          <div className="mini-dock">
            {["Portfolio", "Code", "Mobile", "Stack"].map((item) => (
              <span key={item}>{item.slice(0, 2)}</span>
            ))}
          </div>
          <div className="mini-window">
            <p>ALEX MORGAN</p>
            <strong>WEB & MOBILE DEVELOPER</strong>
          </div>
        </div>
      </Html>
    </group>
  );
}

function Monitor({ progress }: { progress: number }) {
  const glowRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (glowRef.current) {
      glowRef.current.emissiveIntensity = 0.25 + Math.sin(clock.elapsedTime * 2.2) * 0.04;
    }
  });

  return (
    <group position={[0, 1.62, 0.58]}>
      <RoundedBox args={[3.28, 1.96, 0.16]} radius={0.11} smoothness={12}>
        <Matte color="#2b3134" roughness={0.48} metalness={0.08} />
      </RoundedBox>
      <RoundedBox args={[2.94, 1.62, 0.035]} radius={0.055} smoothness={8} position={[0, 0.03, 0.095]}>
        <meshStandardMaterial
          ref={glowRef}
          color="#2f6f83"
          emissive="#315d67"
          emissiveIntensity={0.26}
          roughness={0.3}
          metalness={0.02}
        />
      </RoundedBox>
      <MonitorContent progress={progress} />
      <RoundedBox args={[0.28, 0.7, 0.18]} radius={0.035} smoothness={8} position={[0, -1.24, -0.02]}>
        <Matte color="#4c4b48" roughness={0.42} metalness={0.1} />
      </RoundedBox>
      <RoundedBox args={[1.18, 0.12, 0.72]} radius={0.055} smoothness={8} position={[0, -1.63, 0.12]}>
        <Matte color="#565047" roughness={0.52} />
      </RoundedBox>
    </group>
  );
}

function RoomScene({ progress, pointer }: { progress: number; pointer: { x: number; y: number } }) {
  return (
    <>
      <color attach="background" args={["#eadcc8"]} />
      <ambientLight intensity={0.72} />
      <directionalLight position={[4, 6, 3]} intensity={2.1} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-2.8, 2.2, 2]} color="#f3aa60" intensity={5.2} distance={4.8} />
      <CameraRig progress={progress} pointer={pointer} />
      <group rotation={[0, -0.38, 0]} position={[0, -0.18, 0]}>
        <mesh receiveShadow position={[0, -0.02, 0]}>
          <boxGeometry args={[8.6, 0.08, 6.2]} />
          <meshStandardMaterial color="#d7c5ae" roughness={0.8} />
        </mesh>
        <mesh receiveShadow position={[0, 2.05, -2.65]}>
          <boxGeometry args={[8.6, 4.1, 0.08]} />
          <meshStandardMaterial color="#e7d9c7" roughness={0.86} />
        </mesh>
        <mesh receiveShadow position={[-4.25, 2.05, 0]}>
          <boxGeometry args={[0.08, 4.1, 6.2]} />
          <meshStandardMaterial color="#dccbb7" roughness={0.86} />
        </mesh>

        <group position={[0, 0.74, 1.15]}>
          <RoundedBox args={[5.8, 0.32, 2.35]} radius={0.11} smoothness={12} castShadow receiveShadow>
            <Matte color="#8c6548" roughness={0.64} />
          </RoundedBox>
          <DeskObject position={[-2.45, -0.72, -0.82]} scale={[0.22, 1.42, 0.22]} color="#6b4b38" />
          <DeskObject position={[2.45, -0.72, -0.82]} scale={[0.22, 1.42, 0.22]} color="#6b4b38" />
          <DeskObject position={[-2.45, -0.72, 0.82]} scale={[0.22, 1.42, 0.22]} color="#6b4b38" />
          <DeskObject position={[2.45, -0.72, 0.82]} scale={[0.22, 1.42, 0.22]} color="#6b4b38" />
        </group>

        <Monitor progress={progress} />
        <Keyboard />
        <DeskObject position={[1.35, 0.84, 2.23]} scale={[0.48, 0.065, 0.32]} color="#2d3436" rotation={[0, -0.22, 0]} />
        <DeskObject position={[2.12, 0.9, 1.3]} scale={[0.55, 0.055, 0.92]} color="#25323a" rotation={[0, -0.08, 0]} />
        <DeskObject position={[1.52, 0.92, 0.78]} scale={[0.82, 0.055, 0.58]} color="#a1b7ba" rotation={[0, 0.1, 0]} />
        <DeskObject position={[-2.05, 0.9, 1.85]} scale={[0.78, 0.08, 1.16]} color="#465a64" rotation={[0, 0.18, 0]} />
        <DeskObject position={[-1.86, 0.98, 1.82]} scale={[0.58, 0.035, 0.84]} color="#f6efe3" rotation={[0, 0.18, 0]} />
        <MugSteam />
        <Plant progress={progress} />

        <group position={[2.95, 1.55, 0.35]} rotation={[0, -0.3, 0]}>
          <RoundedBox args={[0.32, 1.25, 0.08]} radius={0.04} smoothness={8}>
            <Matte color="#344247" roughness={0.42} />
          </RoundedBox>
          <RoundedBox args={[0.24, 1.06, 0.025]} radius={0.025} smoothness={6} position={[0, 0, 0.052]}>
            <meshStandardMaterial color="#5b8790" emissive="#24434b" emissiveIntensity={0.22} roughness={0.42} />
          </RoundedBox>
        </group>

        <group position={[-2.72, 1.82, 0.5]} rotation={[0, 0.18, 0]}>
          <DeskObject position={[0, 0.52, 0]} scale={[0.15, 1.05, 0.15]} color="#c48a4e" />
          <DeskObject position={[0.28, 1.05, 0.06]} scale={[0.78, 0.13, 0.28]} color="#efc980" rotation={[0, 0, -0.3]} />
          <pointLight position={[0.42, 0.94, 0.28]} color="#ffc472" intensity={2.2} distance={2.8} />
        </group>

        <group position={[-2.9, 2.88, -2.55]}>
          <DeskObject position={[0, 0, 0]} scale={[1.5, 0.12, 0.28]} color="#b89471" />
          <DeskObject position={[-0.45, 0.22, 0.02]} scale={[0.22, 0.42, 0.18]} color="#355d6a" />
          <DeskObject position={[-0.12, 0.19, 0.02]} scale={[0.22, 0.36, 0.18]} color="#d3885d" />
          <DeskObject position={[0.25, 0.17, 0.02]} scale={[0.26, 0.32, 0.18]} color="#f0dfcb" />
          <DeskObject position={[0.65, 0.22, 0.02]} scale={[0.22, 0.42, 0.18]} color="#65886d" />
        </group>

        <group position={[1.72, 2.68, -2.58]}>
          <DeskObject position={[0, 0, 0]} scale={[1.0, 0.72, 0.04]} color="#4f6f78" />
          <DeskObject position={[1.1, -0.08, 0]} scale={[0.74, 0.96, 0.04]} color="#cc7655" />
          <DeskObject position={[-1.02, -0.03, 0]} scale={[0.72, 0.86, 0.04]} color="#ead2ac" />
        </group>

        <ContactShadows position={[0, 0.03, 0]} opacity={0.32} scale={7} blur={2.8} far={3.8} />
      </group>
    </>
  );
}

function DesktopUI({ progress }: { progress: number }) {
  const desktop = segment(progress, 0.64, 0.82);
  const appOpen = segment(progress, 0.78, 0.98);

  return (
    <div
      className="desktop-ui"
      style={
        {
          "--desktop": desktop,
          "--app-open": appOpen,
        } as CSSProperties
      }
      aria-hidden={desktop < 0.08}
    >
      <div className="desktop-bar">
        <div className="desktop-brand">
          <span>AM</span>
          ALEX / DEV DESKTOP
        </div>
        <div className="desktop-status">
          <Search className="size-4" />
          <Wifi className="size-4" />
          <BatteryMedium className="size-4" />
          <span>10:24</span>
        </div>
      </div>

      <div className="desktop-wallpaper">
        <div className="desktop-widget profile-widget">
          <p>WEB & MOBILE DEVELOPER</p>
          <h2>Design. Build. Ship.</h2>
          <span>6+ years across SaaS, commerce, dashboards, marketplaces and cloud systems.</span>
        </div>

        <div className="desktop-grid">
          {desktopItems.map(([name, label], index) => (
            <button key={name} type="button" className={cn("desktop-icon", index === 0 && "is-target")}>
              <span>
                <Folder className="size-5" />
              </span>
              <strong>{name}</strong>
              <small>{label}</small>
            </button>
          ))}
        </div>

        <div className="desktop-terminal">
          <span>~/products/ui-lab</span>
          <p>next dev --portfolio</p>
          <p>flutter build --demo</p>
          <p>api.health: 200</p>
        </div>

        <div className="dock">
          {["Portfolio", "Code", "Mobile", "Stack", "Notes"].map((item) => (
            <button key={item} type="button" className={item === "Portfolio" ? "active" : ""}>
              {item.slice(0, 2)}
            </button>
          ))}
        </div>
      </div>

      <div className="portfolio-app">
        <div className="window-chrome">
          <span />
          <span />
          <span />
          <strong>Portfolio.app</strong>
        </div>
        <div className="portfolio-shell">
          <p className="portfolio-kicker">ALEX MORGAN</p>
          <h1>WEB & MOBILE DEVELOPER</h1>
          <p className="portfolio-copy">
            Building digital products across web, mobile and cloud. The next phase opens these project worlds from inside this desktop.
          </p>
          <div className="project-portals">
            {portfolioProjects.map(([title, label]) => (
              <button key={title} type="button">
                <span />
                <strong>{title}</strong>
                <small>{label}</small>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StudioIllustration() {
  return (
    <div className="studio-illustration" aria-hidden="true">
      <div className="room-shell">
        <span className="floor-plane" />
        <span className="wall-plane wall-left" />
        <span className="wall-plane wall-back" />
        <span className="window-glow" />
        <span className="light-pool" />
      </div>
      <div className="room-corner">
        <span className="pin-board">
          <i className="note note-a">NEXT / REACT</i>
          <i className="note note-b">API MAP</i>
          <i className="note note-c">SPRINT</i>
          <i className="note note-d" />
        </span>
        <span className="shelf">
          <i />
          <i />
          <i />
          <i />
          <b />
        </span>
      </div>
      <div className="desk-scene">
        <div className="foreground-chair">
          <span />
        </div>
        <div className="foreground-plant">
          <span />
          <span />
          <span />
        </div>
        <div className="rug-iso" />
        <div className="desk-top">
          <div className="lamp">
            <span />
            <i />
          </div>
          <div className="monitor monitor-main">
            <div className="monitor-screen">
              <div className="screen-toolbar" />
              <div className="screen-widget" />
              <div className="screen-terminal" />
              <div className="screen-dock" />
            </div>
            <span />
          </div>
          <div className="monitor monitor-side">
            <div className="monitor-screen side-screen">
              <i />
              <i />
              <i />
            </div>
          </div>
          <div className="keyboard-iso">
            {Array.from({ length: 18 }).map((_, index) => (
              <i key={index} />
            ))}
          </div>
          <div className="mouse-iso" />
          <div className="cable cable-a" />
          <div className="cable cable-b" />
          <div className="phone-iso">
            <span />
          </div>
          <div className="tablet-iso" />
          <div className="mug-iso">
            <span />
          </div>
          <div className="headphones-iso" />
          <div className="notebook-iso">
            <strong>React</strong>
            <small>Flutter</small>
          </div>
          <div className="books-iso">
            <span />
            <span />
            <span />
          </div>
          <div className="speakers-iso speaker-left" />
          <div className="speakers-iso speaker-right" />
        </div>
        <div className="desk-leg leg-a" />
        <div className="desk-leg leg-b" />
        <div className="desk-shadow" />
      </div>
    </div>
  );
}

function Cursor({ pointer, mode }: { pointer: { x: number; y: number }; mode: string }) {
  return (
    <div
      className={cn("world-cursor", mode !== "POINT" && "is-active")}
      style={{ transform: `translate3d(${pointer.x}px, ${pointer.y}px, 0)` }}
      aria-hidden="true"
    >
      <span>{mode}</span>
    </div>
  );
}

export function DeveloperPortfolioExperience() {
  const reducedMotion = useReducedMotion();
  const progress = useScrollTimeline(reducedMotion);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pointer, setPointer] = useState({ x: -120, y: -120 });
  const [cursorMode, setCursorMode] = useState("POINT");

  const pointerForScene = useMemo(() => {
    const width = typeof window === "undefined" ? 1 : Math.max(window.innerWidth, 1);
    const height = typeof window === "undefined" ? 1 : Math.max(window.innerHeight, 1);

    return {
      x: clamp(pointer.x / width - 0.5, -0.5, 0.5),
      y: clamp(pointer.y / height - 0.5, -0.5, 0.5),
    };
  }, [pointer]);

  const chapter = progress < 0.32 ? "ROOM" : progress < 0.62 ? "DESK" : progress < 0.82 ? "MONITOR" : "PORTFOLIO";

  const handleMove = (event: MouseEvent<HTMLElement>) => {
    if (!reducedMotion) setPointer({ x: event.clientX, y: event.clientY });

    const target = event.target as HTMLElement;
    if (target.closest(".portfolio-app, .desktop-icon.is-target")) setCursorMode("OPEN");
    else if (target.closest(".monitor-html")) setCursorMode("ENTER");
    else if (target.closest("button, a")) setCursorMode("INSPECT");
    else setCursorMode("POINT");
  };

  return (
    <main
      className="workstation-portfolio"
      onMouseMove={handleMove}
      style={{ "--progress": progress } as CSSProperties}
    >
      <Cursor pointer={pointer} mode={cursorMode} />

      <header className="studio-nav">
        <a href="#studio" className="studio-mark">
          <span>AM</span>
          ALEX / WEB + MOBILE
        </a>
        <div className="studio-chapter">{chapter}</div>
        <button type="button" className="studio-menu" onClick={() => setMenuOpen((value) => !value)} aria-label="Toggle menu">
          {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
        <nav className={cn(menuOpen && "is-open")}>
          <a href="#studio">Room</a>
          <a href="#desktop">Desktop</a>
          <a href="#portfolio">Portfolio.app</a>
        </nav>
      </header>

      <section id="studio" className="studio-scroll">
        <div className="studio-sticky">
          <StudioIllustration />
          <Canvas
            shadows
            dpr={[1, 1.55]}
            camera={{ position: [6.7, 4.5, 8.2], fov: 42, near: 0.1, far: 100 }}
            gl={{ antialias: true, alpha: false }}
            onCreated={({ camera }) => {
              camera.lookAt(0, 1.25, 0.15);
            }}
          >
            <RoomScene progress={progress} pointer={pointerForScene} />
          </Canvas>

          <div className="hero-note">
            <p>DESIGN. BUILD. SHIP.</p>
            <span>Scroll into the workstation</span>
          </div>

          <DesktopUI progress={progress} />
        </div>
      </section>

      <section className="phase-note">
        <p>Phase 1 gate</p>
        <h2>Room to monitor to desktop is now the core transition.</h2>
        <span>
          Next phase can open project portals into device, app and architecture worlds once this first nested transition feels right.
        </span>
      </section>

      <style>{`
        .workstation-portfolio {
          min-height: 100vh;
          max-width: 100vw;
          overflow-x: clip;
          background: #eadcc8;
          color: #2a211b;
          cursor: none;
          font-family: var(--font-geist-sans), Inter, ui-sans-serif, system-ui, sans-serif;
        }

        .studio-scroll {
          height: 320vh;
          position: relative;
        }

        .studio-sticky {
          position: sticky;
          top: 0;
          min-height: 100vh;
          overflow: hidden;
          background:
            radial-gradient(circle at 72% 24%, rgba(232, 129, 78, 0.22), transparent 24%),
            radial-gradient(circle at 43% 58%, rgba(255,255,255,0.24), transparent 30%),
            linear-gradient(135deg, #efe2cf, #d9bea0 56%, #a77f64);
        }

        .studio-sticky canvas {
          position: absolute !important;
          inset: 0;
        }

        .studio-illustration {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
          transform:
            translate3d(calc(var(--progress) * -16vw), calc(var(--progress) * -8vh), 0)
            scale(calc(1 + var(--progress) * 1.45));
          transform-origin: 58% 53%;
          opacity: calc(1 - var(--progress) * 1.22);
          transition: transform 80ms linear, opacity 80ms linear;
        }

        .room-shell {
          position: absolute;
          inset: 0;
          overflow: hidden;
        }

        .floor-plane {
          position: absolute;
          left: 2%;
          right: -7%;
          bottom: -17%;
          height: 48%;
          background:
            radial-gradient(ellipse at 52% 20%, rgba(80,52,32,0.18), transparent 38%),
            linear-gradient(145deg, rgba(193,153,122,0.18), rgba(121,82,61,0.2));
          clip-path: polygon(10% 0, 100% 28%, 82% 100%, 0 72%);
          filter: blur(0.2px);
        }

        .wall-plane {
          position: absolute;
          opacity: 0.58;
        }

        .wall-left {
          left: 0;
          top: 8%;
          width: 46%;
          height: 72%;
          background: linear-gradient(120deg, rgba(255,255,255,0.16), rgba(117,76,54,0.06));
          clip-path: polygon(0 0, 100% 10%, 86% 86%, 0 100%);
        }

        .wall-back {
          right: 5%;
          top: 7%;
          width: 45%;
          height: 68%;
          background: linear-gradient(160deg, rgba(255,255,255,0.1), rgba(108,71,52,0.08));
          clip-path: polygon(12% 0, 100% 0, 92% 83%, 0 100%);
        }

        .window-glow {
          position: absolute;
          left: 16%;
          top: 16%;
          width: 21vw;
          height: 31vh;
          border-radius: 36px;
          background:
            linear-gradient(180deg, rgba(255,246,225,0.45), rgba(255,246,225,0.08)),
            repeating-linear-gradient(90deg, rgba(85,64,48,0.08) 0 1px, transparent 1px 38px);
          box-shadow: 0 28px 90px rgba(255,229,190,0.28);
          opacity: 0.7;
        }

        .light-pool {
          position: absolute;
          left: 31%;
          top: 35%;
          width: 48vw;
          height: 40vh;
          border-radius: 50%;
          background: rgba(255,228,185,0.22);
          filter: blur(54px);
        }

        .room-corner {
          position: absolute;
          inset: 9% 6% auto auto;
          width: min(42vw, 590px);
          height: 36vh;
          border-left: 1px solid rgba(57, 42, 31, 0.09);
          border-bottom: 1px solid rgba(57, 42, 31, 0.08);
          transform: skewY(-7deg);
        }

        .pin-board {
          position: absolute;
          right: 26%;
          top: 11%;
          width: 250px;
          height: 172px;
          border-radius: 24px;
          border: 1px solid rgba(57, 42, 31, 0.12);
          background:
            linear-gradient(145deg, rgba(255,255,255,0.22), rgba(242,222,192,0.16)),
            #cda782;
          box-shadow: 0 22px 60px rgba(82, 56, 36, 0.13);
        }

        .note {
          position: absolute;
          display: grid;
          place-items: center;
          border: 1px solid rgba(57, 42, 31, 0.08);
          color: rgba(49,36,28,0.58);
          font-size: 0.58rem;
          font-weight: 950;
          letter-spacing: 0.12em;
          font-style: normal;
          box-shadow: 0 12px 26px rgba(82,56,36,0.1);
        }

        .note-a {
          right: 18px;
          top: -18px;
          width: 122px;
          height: 68px;
          transform: rotate(-3deg);
          background: #f2ddbd;
        }

        .note-b {
          left: 24px;
          top: 42px;
          width: 112px;
          height: 120px;
          transform: rotate(3deg);
          background: #89adb3;
        }

        .note-c {
          right: 30px;
          bottom: 24px;
          width: 74px;
          height: 52px;
          background: #efc980;
          transform: rotate(2deg);
        }

        .note-d {
          right: 112px;
          top: 78px;
          width: 54px;
          height: 44px;
          background: #d17d5c;
        }

        .shelf {
          position: absolute;
          right: 2%;
          bottom: 4%;
          display: flex;
          align-items: end;
          gap: 0.5rem;
          width: 260px;
          height: 18px;
          border-radius: 999px;
          background: #9a704f;
          box-shadow: 0 18px 32px rgba(82,56,36,0.12);
        }

        .shelf i {
          display: block;
          width: 26px;
          height: 56px;
          margin-bottom: 10px;
          border-radius: 5px;
          background: #f5ead8;
          box-shadow: inset 0 -8px 0 rgba(49,36,28,0.08);
        }

        .shelf i:nth-child(2) {
          height: 76px;
          background: #c87555;
        }

        .shelf i:nth-child(3) {
          height: 64px;
          background: #41606c;
        }

        .shelf i:nth-child(4) {
          height: 46px;
          background: #78a077;
        }

        .shelf b {
          display: block;
          width: 42px;
          height: 42px;
          margin-bottom: 12px;
          border-radius: 50%;
          background: radial-gradient(circle at 45% 38%, #e9dcc6, #a56f4d 72%);
          box-shadow: inset 0 -8px 0 rgba(65,44,31,0.14);
        }

        .desk-scene {
          position: absolute;
          left: 50%;
          top: 53%;
          width: min(84vw, 1120px);
          height: min(58vw, 690px);
          transform: translate(-50%, -50%) rotateX(57deg) rotateZ(-31deg);
          transform-style: preserve-3d;
        }

        .rug-iso {
          position: absolute;
          left: 8%;
          top: 41%;
          width: 82%;
          height: 50%;
          border-radius: 44px;
          background:
            linear-gradient(135deg, rgba(255,255,255,0.1), transparent),
            repeating-linear-gradient(90deg, rgba(255,255,255,0.16) 0 2px, transparent 2px 28px),
            #bd9d82;
          transform: translateZ(-86px);
          box-shadow: 0 38px 80px rgba(76,50,34,0.2);
        }

        .desk-top {
          position: absolute;
          left: 8%;
          top: 23%;
          width: 84%;
          height: 55%;
          border-radius: 34px;
          background:
            linear-gradient(135deg, rgba(255,255,255,0.22), transparent 24%),
            radial-gradient(circle at 58% 24%, rgba(255,196,129,0.12), transparent 32%),
            linear-gradient(160deg, #a97953, #6f4935);
          box-shadow:
            0 56px 92px rgba(67,42,28,0.28),
            inset 0 3px 0 rgba(255,255,255,0.2),
            inset 0 -18px 0 rgba(64,39,27,0.16);
          transform-style: preserve-3d;
        }

        .desk-top::before {
          content: "";
          position: absolute;
          inset: 18px;
          border-radius: 26px;
          background:
            linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent),
            repeating-linear-gradient(90deg, rgba(62,39,26,0.06) 0 1px, transparent 1px 42px);
          opacity: 0.64;
        }

        .desk-shadow {
          position: absolute;
          left: 4%;
          right: 1%;
          bottom: 2%;
          height: 28%;
          border-radius: 50%;
          background: rgba(62, 41, 29, 0.28);
          filter: blur(34px);
        }

        .desk-leg {
          position: absolute;
          width: 20px;
          height: 120px;
          border-radius: 999px;
          background: #6a4634;
          transform: translateZ(-74px);
          box-shadow: 0 22px 28px rgba(64,42,29,0.16);
        }

        .leg-a {
          left: 16%;
          top: 62%;
        }

        .leg-b {
          right: 17%;
          top: 42%;
        }

        .monitor {
          position: absolute;
          transform-style: preserve-3d;
        }

        .monitor-main {
          left: 27%;
          top: -48%;
          width: 43%;
          height: 63%;
          transform: rotateX(-57deg) rotateZ(31deg) translateZ(132px);
        }

        .monitor-main::before,
        .monitor-side::before {
          content: "";
          position: absolute;
          inset: -12px;
          border-radius: 26px;
          background: linear-gradient(145deg, #3a3e3f, #22282a);
          box-shadow:
            0 34px 78px rgba(45,33,24,0.34),
            0 0 52px rgba(113,159,168,0.16);
        }

        .monitor-screen {
          position: absolute;
          inset: 0;
          overflow: hidden;
          border-radius: 16px;
          background:
            radial-gradient(circle at 78% 22%, rgba(242,154,87,0.42), transparent 30%),
            linear-gradient(135deg, #f5e7d4, #83b1b7 58%, #547780);
          box-shadow:
            inset 0 0 0 1px rgba(255,255,255,0.3),
            0 0 46px rgba(110,164,174,0.22);
        }

        .monitor-main > span {
          position: absolute;
          left: 50%;
          bottom: -92px;
          width: 28px;
          height: 92px;
          border-radius: 8px;
          background: linear-gradient(180deg, #575752, #3f4240);
          transform: translateX(-50%);
        }

        .monitor-main > span::after {
          content: "";
          position: absolute;
          left: 50%;
          bottom: -18px;
          width: 124px;
          height: 22px;
          border-radius: 999px;
          background: #54504b;
          transform: translateX(-50%);
          box-shadow: 0 18px 28px rgba(57,42,31,0.18);
        }

        .monitor-side {
          right: 14%;
          top: -28%;
          width: 13%;
          height: 48%;
          transform: rotateX(-57deg) rotateZ(31deg) translateZ(100px);
        }

        .side-screen {
          background: linear-gradient(180deg, #314c55, #6e9ba2);
        }

        .side-screen i {
          display: block;
          width: 68%;
          height: 8px;
          margin: 18px auto 0;
          border-radius: 999px;
          background: rgba(255,255,255,0.45);
        }

        .screen-toolbar,
        .screen-dock,
        .screen-widget,
        .screen-terminal {
          position: absolute;
          border-radius: 12px;
          background: rgba(255,255,255,0.48);
        }

        .screen-toolbar {
          left: 0;
          right: 0;
          top: 0;
          height: 15%;
          border-radius: 0;
        }

        .screen-widget {
          left: 8%;
          top: 27%;
          width: 42%;
          height: 38%;
          background:
            linear-gradient(135deg, rgba(255,255,255,0.62), rgba(255,255,255,0.3)),
            repeating-linear-gradient(0deg, transparent 0 18px, rgba(45,61,66,0.08) 18px 19px);
        }

        .screen-terminal {
          right: 8%;
          bottom: 18%;
          width: 34%;
          height: 34%;
          background: rgba(42,48,52,0.72);
        }

        .screen-terminal::before,
        .screen-terminal::after {
          content: "";
          position: absolute;
          left: 15%;
          right: 18%;
          height: 6px;
          border-radius: 999px;
          background: rgba(255,255,255,0.45);
        }

        .screen-terminal::before {
          top: 28%;
        }

        .screen-terminal::after {
          top: 52%;
          right: 36%;
          background: rgba(243,166,94,0.56);
        }

        .screen-dock {
          left: 30%;
          right: 30%;
          bottom: 6%;
          height: 10%;
          border-radius: 999px;
        }

        .keyboard-iso {
          position: absolute;
          left: 35%;
          bottom: 13%;
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 5px;
          width: 212px;
          padding: 14px;
          border-radius: 14px;
          background:
            linear-gradient(135deg, rgba(255,255,255,0.28), transparent),
            #d9d0c1;
          transform: translateZ(54px);
          box-shadow: 0 18px 28px rgba(57,42,31,0.16);
        }

        .keyboard-iso i {
          height: 11px;
          border-radius: 4px;
          background: #fbf4e8;
        }

        .mouse-iso,
        .phone-iso,
        .tablet-iso,
        .mug-iso,
        .notebook-iso,
        .books-iso,
        .speakers-iso,
        .lamp {
          position: absolute;
          transform-style: preserve-3d;
          transform: translateZ(46px);
          box-shadow: 0 16px 28px rgba(57,42,31,0.13);
        }

        .mouse-iso {
          right: 29%;
          bottom: 16%;
          width: 62px;
          height: 40px;
          border-radius: 50%;
          background:
            radial-gradient(circle at 38% 28%, rgba(255,255,255,0.12), transparent 30%),
            #2f3436;
        }

        .phone-iso {
          right: 13%;
          bottom: 21%;
          width: 50px;
          height: 96px;
          border-radius: 13px;
          background: #27343b;
        }

        .phone-iso span {
          position: absolute;
          inset: 8px;
          border-radius: 9px;
          background: #83adb5;
        }

        .tablet-iso {
          left: 17%;
          bottom: 16%;
          width: 138px;
          height: 88px;
          border-radius: 14px;
          background:
            linear-gradient(135deg, rgba(255,255,255,0.22), transparent),
            #a9c1bf;
        }

        .mug-iso {
          right: 14%;
          top: 34%;
          width: 54px;
          height: 54px;
          border-radius: 50%;
          background: #f2dfc8;
        }

        .mug-iso span {
          position: absolute;
          right: -14px;
          top: 14px;
          width: 22px;
          height: 22px;
          border: 5px solid #f2dfc8;
          border-radius: 50%;
        }

        .notebook-iso {
          left: 13%;
          top: 35%;
          display: grid;
          width: 148px;
          height: 104px;
          border-radius: 12px;
          background:
            linear-gradient(90deg, rgba(207,118,85,0.18) 0 8px, transparent 8px),
            repeating-linear-gradient(0deg, transparent 0 22px, rgba(41,50,53,0.08) 22px 23px),
            #f6ead9;
          padding: 14px;
          color: #293235;
          font-size: 0.74rem;
        }

        .headphones-iso {
          right: 20%;
          top: 32%;
          width: 92px;
          height: 74px;
          border: 12px solid #293235;
          border-bottom-color: transparent;
          border-radius: 50% 50% 18px 18px;
          background: transparent;
          box-shadow: none;
        }

        .headphones-iso::before,
        .headphones-iso::after {
          content: "";
          position: absolute;
          bottom: -10px;
          width: 22px;
          height: 34px;
          border-radius: 12px;
          background: #293235;
        }

        .headphones-iso::before {
          left: -9px;
        }

        .headphones-iso::after {
          right: -9px;
        }

        .cable {
          position: absolute;
          height: 2px;
          border-radius: 999px;
          background: rgba(45,35,29,0.42);
          box-shadow: 0 3px 7px rgba(45,35,29,0.12);
          transform: translateZ(58px);
        }

        .cable-a {
          left: 42%;
          bottom: 26%;
          width: 190px;
          transform: translateZ(58px) rotate(-12deg);
        }

        .cable-b {
          right: 18%;
          bottom: 34%;
          width: 126px;
          transform: translateZ(58px) rotate(22deg);
        }

        .notebook-iso small {
          color: #c47353;
          font-weight: 900;
        }

        .books-iso {
          left: 8%;
          bottom: 40%;
          display: grid;
          gap: 6px;
          width: 82px;
          background: transparent;
          box-shadow: none;
        }

        .books-iso span {
          height: 16px;
          border-radius: 5px;
          background: #cf7655;
          box-shadow: 0 12px 18px rgba(57,42,31,0.12);
        }

        .books-iso span:nth-child(2) {
          background: #456270;
        }

        .books-iso span:nth-child(3) {
          background: #e7c686;
        }

        .speakers-iso {
          top: 22%;
          width: 42px;
          height: 58px;
          border-radius: 12px;
          background: #30383b;
        }

        .speaker-left {
          left: 24%;
        }

        .speaker-right {
          right: 27%;
        }

        .speakers-iso::after {
          content: "";
          position: absolute;
          left: 50%;
          top: 50%;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #719aa1;
          transform: translate(-50%, -50%);
        }

        .lamp {
          left: 19%;
          top: 16%;
          width: 18px;
          height: 120px;
          border-radius: 999px;
          background: #c7854f;
        }

        .lamp span {
          position: absolute;
          left: -12px;
          top: -42px;
          width: 96px;
          height: 42px;
          border-radius: 999px 999px 12px 12px;
          background: #efc980;
          box-shadow: 0 0 34px rgba(255,189,101,0.38);
        }

        .lamp i {
          position: absolute;
          left: 24px;
          top: -24px;
          width: 150px;
          height: 118px;
          border-radius: 50%;
          background: rgba(255,202,124,0.28);
          filter: blur(24px);
        }

        .foreground-chair {
          position: absolute;
          right: -4%;
          bottom: 12%;
          z-index: 5;
          width: 180px;
          height: 190px;
          transform: rotateX(-58deg) rotateZ(-22deg) translateZ(148px);
          opacity: 0.9;
          filter: drop-shadow(0 22px 22px rgba(57,42,31,0.18));
        }

        .foreground-chair::before {
          content: "";
          position: absolute;
          left: 18px;
          top: 0;
          width: 128px;
          height: 104px;
          border-radius: 34px 34px 22px 22px;
          background:
            linear-gradient(135deg, rgba(255,255,255,0.12), transparent),
            #47565a;
        }

        .foreground-chair span {
          position: absolute;
          left: 43px;
          bottom: 14px;
          width: 86px;
          height: 74px;
          border-radius: 28px;
          background: #354246;
        }

        .foreground-plant {
          position: absolute;
          left: -6%;
          bottom: 0%;
          z-index: 4;
          width: 154px;
          height: 204px;
          transform: rotateX(-58deg) rotateZ(30deg) translateZ(150px);
          filter: drop-shadow(0 22px 24px rgba(57,42,31,0.16));
        }

        .foreground-plant::before {
          content: "";
          position: absolute;
          left: 36px;
          bottom: 0;
          width: 72px;
          height: 74px;
          border-radius: 22px 22px 18px 18px;
          background:
            linear-gradient(135deg, rgba(255,255,255,0.12), transparent),
            #bd744e;
        }

        .foreground-plant span {
          position: absolute;
          left: 64px;
          bottom: 62px;
          width: 30px;
          height: 118px;
          border-radius: 999px;
          background: #60916a;
          transform-origin: bottom center;
        }

        .foreground-plant span:nth-child(1) {
          transform: rotate(-28deg);
        }

        .foreground-plant span:nth-child(2) {
          transform: rotate(10deg);
          background: #78a477;
        }

        .foreground-plant span:nth-child(3) {
          transform: rotate(34deg);
        }

        .studio-nav {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 50;
          display: grid;
          grid-template-columns: 1fr auto auto;
          align-items: center;
          gap: 1rem;
          padding: 0.85rem clamp(1rem, 4vw, 3.5rem);
          color: #31241c;
          pointer-events: none;
        }

        .studio-mark,
        .studio-menu,
        .studio-nav nav a {
          pointer-events: auto;
        }

        .studio-mark {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          width: fit-content;
          color: inherit;
          font-size: 0.74rem;
          font-weight: 900;
          letter-spacing: 0.18em;
          text-decoration: none;
        }

        .studio-mark span {
          display: grid;
          width: 2.1rem;
          height: 2.1rem;
          place-items: center;
          border: 1px solid rgba(49,36,28,0.24);
          background: rgba(255,255,255,0.42);
          box-shadow: 0 10px 28px rgba(73,47,30,0.1);
        }

        .studio-chapter {
          border: 1px solid rgba(49,36,28,0.16);
          background: rgba(255,255,255,0.36);
          padding: 0.55rem 0.85rem;
          font-size: 0.68rem;
          font-weight: 900;
          letter-spacing: 0.18em;
        }

        .studio-menu {
          display: none;
          place-items: center;
          width: 2.35rem;
          height: 2.35rem;
          border: 1px solid rgba(49,36,28,0.18);
          background: rgba(255,255,255,0.42);
          color: #31241c;
        }

        .studio-nav nav {
          position: fixed;
          right: clamp(1rem, 4vw, 3.5rem);
          top: 0.85rem;
          display: flex;
          gap: 0.45rem;
          pointer-events: auto;
        }

        .studio-nav nav a {
          border: 1px solid rgba(49,36,28,0.14);
          background: rgba(255,255,255,0.34);
          padding: 0.55rem 0.75rem;
          color: #31241c;
          font-size: 0.68rem;
          font-weight: 850;
          letter-spacing: 0.1em;
          white-space: nowrap;
          text-decoration: none;
          text-transform: uppercase;
        }

        .hero-note {
          position: absolute;
          left: clamp(1rem, 5vw, 4.5rem);
          bottom: clamp(5rem, 9vh, 7rem);
          z-index: 5;
          max-width: 18rem;
          color: #30241d;
          opacity: calc(1 - min(var(--progress) * 4, 1));
          transform: translateY(calc(var(--progress) * 40px));
          pointer-events: none;
        }

        .hero-note p {
          font-size: clamp(1.4rem, 2.6vw, 3.2rem);
          font-weight: 950;
          letter-spacing: -0.05em;
          line-height: 0.95;
        }

        .hero-note span {
          display: block;
          margin-top: 0.8rem;
          color: rgba(48,36,29,0.62);
          font-size: 0.9rem;
          font-weight: 650;
        }

        .monitor-html {
          width: 410px;
          height: 226px;
          overflow: hidden;
          border-radius: 10px;
          background:
            radial-gradient(circle at 78% 24%, rgba(238, 158, 93, 0.28), transparent 32%),
            linear-gradient(135deg, #e9dcc9, #82abb3);
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.32);
          color: #253036;
          font-family: inherit;
        }

        .mini-bar {
          display: flex;
          justify-content: space-between;
          padding: 10px 12px;
          background: rgba(255,255,255,0.38);
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 0.12em;
        }

        .mini-wallpaper {
          position: relative;
          height: 164px;
          padding: 14px;
        }

        .mini-widget {
          width: 155px;
          border: 1px solid rgba(37,48,54,0.12);
          background: rgba(255,255,255,0.45);
          padding: 12px;
          border-radius: 14px;
        }

        .mini-widget p {
          margin: 0;
          color: #b26442;
          font-size: 8px;
          font-weight: 900;
          letter-spacing: 0.12em;
        }

        .mini-widget strong {
          display: block;
          margin-top: 6px;
          font-size: 18px;
          line-height: 0.98;
        }

        .mini-terminal {
          position: absolute;
          right: 14px;
          bottom: 14px;
          display: grid;
          gap: 5px;
          width: 132px;
          border-radius: 12px;
          background: rgba(37,48,54,0.72);
          padding: 10px;
          color: rgba(255,255,255,0.76);
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 8px;
        }

        .mini-dock {
          position: absolute;
          left: 50%;
          bottom: 10px;
          display: flex;
          gap: 7px;
          transform: translateX(-50%);
          border-radius: 999px;
          background: rgba(255,255,255,0.5);
          padding: 7px;
        }

        .mini-dock span {
          display: grid;
          width: 24px;
          height: 24px;
          place-items: center;
          border-radius: 8px;
          background: #f3a65e;
          color: #352419;
          font-size: 8px;
          font-weight: 900;
        }

        .mini-window {
          position: absolute;
          right: 24px;
          top: 42px;
          width: 118px;
          border-radius: 12px;
          background: rgba(255,255,255,0.58);
          padding: 10px;
        }

        .mini-window p {
          margin: 0;
          color: #b26442;
          font-size: 8px;
          font-weight: 900;
        }

        .mini-window strong {
          display: block;
          margin-top: 4px;
          font-size: 12px;
          line-height: 1;
        }

        .desktop-ui {
          position: absolute;
          inset: 0;
          z-index: 12;
          display: grid;
          grid-template-rows: auto 1fr;
          background:
            radial-gradient(circle at 82% 18%, rgba(238, 158, 93, 0.3), transparent 28%),
            linear-gradient(135deg, #eadcc8, #7ca8b0);
          color: #253036;
          opacity: var(--desktop);
          transform: scale(calc(1.04 - var(--desktop) * 0.04));
          pointer-events: none;
        }

        .desktop-ui[aria-hidden="false"] {
          pointer-events: auto;
        }

        .desktop-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(37,48,54,0.12);
          background: rgba(255,255,255,0.36);
          padding: 0.8rem clamp(1rem, 3vw, 2rem);
          backdrop-filter: blur(18px);
        }

        .desktop-brand,
        .desktop-status {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.74rem;
          font-weight: 900;
          letter-spacing: 0.14em;
        }

        .desktop-brand span {
          display: grid;
          width: 2rem;
          height: 2rem;
          place-items: center;
          border-radius: 10px;
          background: #f3a65e;
        }

        .desktop-wallpaper {
          position: relative;
          overflow: hidden;
          padding: clamp(1rem, 4vw, 3rem);
        }

        .desktop-widget {
          width: min(28rem, calc(100vw - 2rem));
          border: 1px solid rgba(37,48,54,0.12);
          border-radius: 22px;
          background: rgba(255,255,255,0.43);
          padding: clamp(1.2rem, 3vw, 2rem);
          box-shadow: 0 24px 70px rgba(54,41,32,0.14);
          backdrop-filter: blur(18px);
        }

        .desktop-widget p,
        .portfolio-kicker {
          margin: 0;
          color: #b26442;
          font-size: 0.72rem;
          font-weight: 950;
          letter-spacing: 0.18em;
        }

        .desktop-widget h2 {
          margin: 0.8rem 0 0;
          font-size: clamp(2.5rem, 5vw, 5.8rem);
          line-height: 0.84;
          letter-spacing: -0.07em;
        }

        .desktop-widget span {
          display: block;
          margin-top: 1rem;
          max-width: 24rem;
          color: rgba(37,48,54,0.68);
          line-height: 1.6;
        }

        .desktop-grid {
          position: absolute;
          top: 8rem;
          right: clamp(1rem, 6vw, 5rem);
          display: grid;
          grid-template-columns: repeat(2, minmax(130px, 1fr));
          gap: 1rem;
          width: min(24rem, calc(100vw - 2rem));
        }

        .desktop-icon {
          border: 1px solid rgba(37,48,54,0.12);
          border-radius: 20px;
          background: rgba(255,255,255,0.42);
          padding: 1rem;
          color: #253036;
          text-align: left;
          box-shadow: 0 18px 50px rgba(54,41,32,0.1);
          transform: translateY(calc((1 - var(--desktop)) * 24px));
          transition: transform 220ms ease, background 220ms ease;
        }

        .desktop-icon:hover,
        .desktop-icon.is-target {
          background: rgba(255,246,231,0.72);
          transform: translateY(-4px);
        }

        .desktop-icon span {
          display: grid;
          width: 2.45rem;
          height: 2.45rem;
          place-items: center;
          border-radius: 14px;
          background: #f3a65e;
        }

        .desktop-icon strong,
        .desktop-icon small {
          display: block;
        }

        .desktop-icon strong {
          margin-top: 0.75rem;
          font-size: 0.86rem;
        }

        .desktop-icon small {
          margin-top: 0.25rem;
          color: rgba(37,48,54,0.55);
        }

        .desktop-terminal {
          position: absolute;
          left: clamp(1rem, 4vw, 3rem);
          bottom: 6rem;
          width: min(24rem, calc(100vw - 2rem));
          border-radius: 20px;
          background: rgba(37,48,54,0.76);
          padding: 1rem;
          color: rgba(255,255,255,0.75);
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          box-shadow: 0 24px 70px rgba(37,48,54,0.2);
        }

        .desktop-terminal span {
          color: #f3a65e;
        }

        .desktop-terminal p {
          margin: 0.5rem 0 0;
        }

        .dock {
          position: absolute;
          left: 50%;
          bottom: 1.3rem;
          display: flex;
          gap: 0.6rem;
          transform: translateX(-50%);
          border-radius: 999px;
          background: rgba(255,255,255,0.5);
          padding: 0.65rem;
          box-shadow: 0 18px 50px rgba(54,41,32,0.16);
          backdrop-filter: blur(20px);
        }

        .dock button {
          display: grid;
          width: 2.65rem;
          height: 2.65rem;
          place-items: center;
          border: 0;
          border-radius: 16px;
          background: rgba(37,48,54,0.12);
          color: #253036;
          font-weight: 950;
        }

        .dock button.active {
          background: #f3a65e;
        }

        .portfolio-app {
          position: absolute;
          left: 50%;
          top: 50%;
          width: min(72rem, calc(100vw - 2rem));
          height: min(44rem, calc(100vh - 5rem));
          overflow: hidden;
          border: 1px solid rgba(37,48,54,0.14);
          border-radius: calc(28px - var(--app-open) * 12px);
          background: #fbf6ee;
          box-shadow: 0 36px 120px rgba(54,41,32,0.26);
          opacity: var(--app-open);
          transform:
            translate(-50%, -50%)
            scale(calc(0.18 + var(--app-open) * 0.82))
            translateY(calc((1 - var(--app-open)) * 26vh));
          pointer-events: none;
        }

        .window-chrome {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          border-bottom: 1px solid rgba(37,48,54,0.1);
          background: rgba(255,255,255,0.55);
          padding: 0.75rem 1rem;
        }

        .window-chrome span {
          width: 0.72rem;
          height: 0.72rem;
          border-radius: 50%;
          background: #d4845d;
        }

        .window-chrome span:nth-child(2) {
          background: #efc980;
        }

        .window-chrome span:nth-child(3) {
          background: #74a783;
        }

        .window-chrome strong {
          margin-left: 0.75rem;
          font-size: 0.78rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .portfolio-shell {
          padding: clamp(1.4rem, 4vw, 3.4rem);
        }

        .portfolio-shell h1 {
          margin: 0.8rem 0 0;
          max-width: 52rem;
          font-size: clamp(3rem, 8vw, 8.4rem);
          line-height: 0.82;
          letter-spacing: -0.075em;
        }

        .portfolio-copy {
          max-width: 34rem;
          color: rgba(37,48,54,0.64);
          font-size: 1.05rem;
          line-height: 1.7;
        }

        .project-portals {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          margin-top: 2rem;
        }

        .project-portals button {
          min-height: 13rem;
          border: 1px solid rgba(37,48,54,0.1);
          border-radius: 24px;
          background:
            radial-gradient(circle at 70% 20%, rgba(243,166,94,0.35), transparent 34%),
            #efe0cd;
          padding: 1rem;
          color: #253036;
          text-align: left;
        }

        .project-portals button span {
          display: block;
          width: 100%;
          height: 6rem;
          border-radius: 18px;
          background:
            linear-gradient(135deg, rgba(37,48,54,0.1), transparent),
            repeating-linear-gradient(90deg, rgba(37,48,54,0.14) 0 1px, transparent 1px 22px);
        }

        .project-portals strong,
        .project-portals small {
          display: block;
        }

        .project-portals strong {
          margin-top: 1rem;
        }

        .project-portals small {
          margin-top: 0.3rem;
          color: rgba(37,48,54,0.55);
        }

        .world-cursor {
          position: fixed;
          left: -21px;
          top: -21px;
          z-index: 100;
          display: grid;
          width: 42px;
          height: 42px;
          place-items: center;
          border: 1px solid rgba(49,36,28,0.44);
          border-radius: 50%;
          pointer-events: none;
          transition: width 180ms ease, height 180ms ease, border-color 180ms ease, background 180ms ease;
        }

        .world-cursor.is-active {
          width: 78px;
          height: 78px;
          border-color: rgba(49,36,28,0.16);
          background: rgba(255,255,255,0.24);
          backdrop-filter: blur(8px);
        }

        .world-cursor span {
          color: #31241c;
          font-size: 0.58rem;
          font-weight: 950;
          letter-spacing: 0.12em;
        }

        .phase-note {
          padding: clamp(5rem, 10vw, 9rem) clamp(1rem, 6vw, 5rem);
          background: #fbf6ee;
          color: #253036;
        }

        .phase-note p {
          margin: 0;
          color: #b26442;
          font-size: 0.74rem;
          font-weight: 950;
          letter-spacing: 0.18em;
          text-transform: uppercase;
        }

        .phase-note h2 {
          margin: 1rem 0 0;
          max-width: 62rem;
          font-size: clamp(2.8rem, 7vw, 7rem);
          line-height: 0.9;
          letter-spacing: -0.07em;
        }

        .phase-note span {
          display: block;
          margin-top: 1.4rem;
          max-width: 42rem;
          color: rgba(37,48,54,0.62);
          font-size: 1.05rem;
          line-height: 1.7;
        }

        @media (max-width: 900px) {
          .studio-nav {
            grid-template-columns: 1fr auto auto;
          }

          .studio-menu {
            display: grid;
          }

          .studio-nav nav {
            top: 4rem;
            left: 1rem;
            right: 1rem;
            display: none;
            flex-direction: column;
          }

          .studio-nav nav.is-open {
            display: flex;
          }

          .desktop-grid {
            top: auto;
            right: 1rem;
            bottom: 7rem;
            grid-template-columns: repeat(2, 1fr);
          }

          .desktop-terminal {
            display: none;
          }

          .project-portals {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 640px) {
          .workstation-portfolio {
            cursor: auto;
          }

          .world-cursor {
            display: none;
          }

          .studio-scroll {
            height: 280vh;
          }

          .studio-nav {
            grid-template-columns: 1fr auto;
          }

          .studio-menu {
            position: fixed;
            top: 1rem;
            right: 1rem;
            display: grid;
            z-index: 90;
            grid-column: 2;
            justify-self: end;
            border-color: rgba(49,36,28,0.32);
            background: rgba(255,255,255,0.78);
            color: #31241c;
            opacity: 1;
            visibility: visible;
            box-shadow: 0 10px 28px rgba(73,47,30,0.12);
          }

          .studio-mark {
            max-width: 14rem;
            overflow: hidden;
            white-space: nowrap;
          }

          .studio-chapter {
            display: none;
          }

          .desktop-brand {
            letter-spacing: 0.08em;
          }

          .desktop-status {
            gap: 0.45rem;
          }

          .desktop-widget {
            margin-top: 3rem;
          }

          .desktop-grid {
            left: 1rem;
            right: 1rem;
            width: auto;
            grid-template-columns: 1fr 1fr;
          }

          .desktop-icon {
            padding: 0.75rem;
          }

          .dock {
            max-width: calc(100vw - 2rem);
          }

          .portfolio-app {
            height: min(43rem, calc(100vh - 5rem));
          }

          .portfolio-shell h1 {
            font-size: clamp(2.6rem, 14vw, 4.4rem);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .workstation-portfolio *,
          .workstation-portfolio *::before,
          .workstation-portfolio *::after {
            animation-duration: 0.001ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.001ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </main>
  );
}
