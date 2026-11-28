"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, Float, PerspectiveCamera } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";

import { Workspace } from "./Workspace";

gsap.registerPlugin(ScrollTrigger);

export default function CanvasView({ scrollerRef }) {
  const workspaceRef = useRef(null);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [cameraAspect, setCameraAspect] = useState(16 / 9);

  useEffect(() => {
    const updateCameraAspect = () => {
      setCameraAspect(window.innerWidth / window.innerHeight);
    };

    updateCameraAspect();
    window.addEventListener("resize", updateCameraAspect);

    return () => window.removeEventListener("resize", updateCameraAspect);
  }, []);

  useLayoutEffect(() => {
    let context;
    const timeoutId = window.setTimeout(() => {
      const scroller = scrollerRef?.current;
      const workspace = workspaceRef.current;

      // Safety check: wait until layout scroller container and 3D sub-elements are fully initialized
      if (!scroller || !workspace || !workspace.root || !workspace.monitor) return;

      context = gsap.context(() => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: scroller,
            scroller: scroller, // CRUCIAL: Directs GSAP to look inside your custom layout scroll container
            start: "top top",
            end: () => `+=${scroller.scrollHeight - scroller.clientHeight}`,
            scrub: 1,           // Adds smooth-scrub interpolation for silky fluid motion
            invalidateOnRefresh: true,
          },
        });

        // Section 1 -> Section 2: Smooth camera shifts and primary desk repositioning
        timeline
          .to(workspace.root.rotation, { x: 0.2, y: 0.28, z: 0.02, ease: "power1.inOut" }, 0)
          .to(workspace.root.position, { x: -0.15, y: -0.18, z: 0.72, ease: "power1.inOut" }, 0)

          // Panning deep into the monitor panel frame
          .to(workspace.monitor.rotation, { x: -0.04, y: -0.34, ease: "power1.inOut" }, 0.2)
          .to(workspace.monitor.position, { x: -0.2, y: 0.22, z: 0.35, ease: "power1.inOut" }, 0.2)
          .to(workspace.desk.rotation, { y: -0.22, ease: "power1.inOut" }, 0.4)
          .to(workspace.light, { intensity: 3.4, ease: "none" }, 0.4);

        // Section 2 -> Section 3: Project cards lift sequence animation
        if (Array.isArray(workspace.projectBlocks)) {
          workspace.projectBlocks.forEach((block, index) => {
            if (!block) return;
            const startOffset = 0.5 + index * 0.05; // Staggers the activation point down the scroll timeline path
            timeline
              .to(block.position, { y: block.position.y + 0.55 + index * 0.12, ease: "back.out(1.7)" }, startOffset)
              .to(block.rotation, { x: block.rotation.x + 0.6, y: block.rotation.y + 0.85, ease: "power2.out" }, startOffset);
          });
        }

        // Final Transition Section: Contact Ring resolution sequence
        if (workspace.contactRing) {
          timeline
            .to(workspace.contactRing.scale, { x: 1.75, y: 1.75, z: 1.75, ease: "elastic.out(1, 0.75)" }, 0.8)
            .to(workspace.contactRing.rotation, { z: Math.PI * 1.35, ease: "power2.inOut" }, 0.8);
        }

        ScrollTrigger.refresh(true);
      }, scroller);
    }, 100);

    return () => {
      window.clearTimeout(timeoutId);
      context?.revert();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/refs -- The timeline must re-check the mounted R3F model instance after Workspace reports readiness.
  }, [scrollerRef, workspaceReady, workspaceRef.current]);

  const cameraPosition = Array.of(0, 1.1, 8);
  const groupWorkspacePosition = Array.of(1.8, -1.0, 0);
  const backdropBoxGeometry = Array.of(30.0, 20.0, 0.1);

  return (
    <>
      <div className="portfolio-v3-canvas" aria-hidden="true">
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "block",
            position: "absolute",
            inset: 0,
          }}
        >
          <Canvas
            shadows
            dpr={[1, 1.6]}
            gl={{ antialias: true, alpha: true }}
            resize={{ scroll: false, debounce: 0 }}
            style={{ display: "block", pointerEvents: "none" }}
          >
            <color attach="background" args={["#caa17b"]} />
            <PerspectiveCamera
              makeDefault
              aspect={cameraAspect}
              manual={false}
              position={cameraPosition}
              fov={42}
            />

            <ambientLight intensity={0.85} />
            <directionalLight position={[3, 4, 3]} intensity={1.2} castShadow />

            {/* Workspace backdrop alignment panel mesh */}
            <mesh position={[1.35, 0.02, -1.15]} rotation={[0, -0.22, 0]}>
              <boxGeometry args={backdropBoxGeometry} />
              <meshStandardMaterial color="#e9d9c0" roughness={0.55} />
            </mesh>

            <Suspense fallback={null}>
              <Float speed={1.3} rotationIntensity={0.12} floatIntensity={0.18}>
                <group position={groupWorkspacePosition} scale={2.2}>
                  <Workspace ref={workspaceRef} onReady={() => setWorkspaceReady(true)} />
                </group>
              </Float>
            </Suspense>

            <ContactShadows position={[0, -1.72, 0]} opacity={0.34} scale={7} blur={2.6} far={3.2} />
          </Canvas>
        </div>
      </div>
    </>
  );
}
