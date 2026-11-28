"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr, Bvh, MeshTransmissionMaterial } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

export default function FluidCanvas({ scrollerRef }) {
  const cameraRef = useRef(null);
  const magentaRef = useRef(null);
  const cyanRef = useRef(null);
  const amberRef = useRef(null);
  const violetRef = useRef(null);

  useLayoutEffect(() => {
    let context;
    const timeoutId = window.setTimeout(() => {
      const scroller = scrollerRef?.current;
      const camera = cameraRef.current;
      const meshes = [magentaRef.current, cyanRef.current, amberRef.current, violetRef.current];

      if (!scroller || !camera || meshes.some((mesh) => !mesh)) return;

      context = gsap.context(() => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: scroller,
            scroller,
            start: "top top",
            end: () => `+=${scroller.scrollHeight - scroller.clientHeight}`,
            scrub: 1.1,
            invalidateOnRefresh: true,
          },
        });

        timeline
          .to(camera, {
            fov: 50,
            ease: "power2.inOut",
            onUpdate: () => camera.updateProjectionMatrix(),
          }, 0)
          .to(magentaRef.current.scale, { x: 1.55, y: 0.82, z: 1.25, ease: "power2.inOut" }, 0)
          .to(cyanRef.current.position, { x: 1.85, y: 0.62, z: -0.8, ease: "power2.inOut" }, 0.3)
          .to(cyanRef.current.scale, { x: 0.9, y: 1.45, z: 1.1, ease: "power2.inOut" }, 0.3)
          .to(camera, {
            fov: 34,
            ease: "power2.inOut",
            onUpdate: () => camera.updateProjectionMatrix(),
          }, 0.7)
          .to(amberRef.current.scale, { x: 1.35, y: 1.35, z: 0.72, ease: "power2.inOut" }, 0.7)
          .to(violetRef.current.position, { x: -2.3, y: -1.18, z: -1.1, ease: "power2.inOut" }, 0.7)
          .to(violetRef.current.scale, { x: 1.18, y: 0.78, z: 1.62, ease: "power2.inOut" }, 0.7);

        ScrollTrigger.refresh(true);
      }, scroller);
    }, 100);

    return () => {
      window.clearTimeout(timeoutId);
      context?.revert();
    };
  }, [scrollerRef]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        width: "100%",
        height: "100dvh",
        pointerEvents: "none",
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 7.2], fov: 42 }}
        dpr={[1, 1.7]}
        gl={{ antialias: true, alpha: true }}
        resize={{ scroll: false, debounce: 0 }}
        shadows
        onCreated={({ camera }) => {
          cameraRef.current = camera;
        }}
        style={{ display: "block" }}
      >
        <color attach="background" args={["#05020b"]} />
        <ambientLight intensity={0.55} />
        <pointLight position={[0, 2.8, 4]} intensity={3.2} color="#ffffff" />
        <pointLight position={[-4, -2, 2]} intensity={3} color="#ff007f" />
        <pointLight position={[4, 1, 1]} intensity={2.4} color="#00e5ff" />
        <AdaptiveDpr pixelated />

        <Bvh firstHitOnly>
          <FluidMesh ref={magentaRef} position={[-1.9, 0.58, -0.45]} rotation={[0.18, 0.4, -0.22]} speed={0.18}>
            <torusKnotGeometry args={[0.95, 0.28, 180, 28]} />
            <meshStandardMaterial roughness={0.88} metalness={0.08} color="#2b0822" emissive="#ff007f" emissiveIntensity={1.55} />
          </FluidMesh>

          <FluidMesh ref={cyanRef} position={[1.25, 0.12, -1]} rotation={[0.5, -0.24, 0.2]} speed={0.14}>
            <sphereGeometry args={[1.18, 96, 96]} />
            <meshStandardMaterial roughness={0.9} metalness={0.1} color="#062b34" emissive="#00e5ff" emissiveIntensity={1.42} />
          </FluidMesh>

          <FluidMesh ref={amberRef} position={[0.95, -1.18, -0.25]} rotation={[0.12, 0.3, 0.35]} speed={0.2}>
            <torusKnotGeometry args={[0.72, 0.22, 160, 24, 3, 5]} />
            <meshStandardMaterial roughness={0.86} metalness={0.08} color="#3a2104" emissive="#ffb000" emissiveIntensity={1.36} />
          </FluidMesh>

          <FluidMesh ref={violetRef} position={[-0.55, -0.86, -1.45]} rotation={[0.3, -0.5, -0.1]} speed={0.16}>
            <sphereGeometry args={[0.86, 96, 96]} />
            <meshStandardMaterial roughness={0.92} metalness={0.08} color="#180b36" emissive="#8f5cff" emissiveIntensity={1.5} />
          </FluidMesh>

          <mesh position={[0, 0, 1.05]} scale={[3.25, 2.15, 0.08]}>
            <boxGeometry args={[1, 1, 1]} />
            <MeshTransmissionMaterial
              transmission={0.95}
              roughness={0.15}
              thickness={0.6}
              chromaticAberration={0.06}
              anisotropy={0.1}
            />
          </mesh>
        </Bvh>
      </Canvas>
    </div>
  );
}

const FluidMesh = forwardRef(function FluidMesh({ children, position, rotation, speed }, ref) {
  const meshRef = useRef(null);

  useImperativeHandle(ref, () => meshRef.current, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;

    const time = clock.getElapsedTime();
    meshRef.current.rotation.x = rotation[0] + Math.sin(time * speed) * 0.18;
    meshRef.current.rotation.y = rotation[1] + time * speed;
    meshRef.current.position.y = position[1] + Math.sin(time * speed * 1.7) * 0.08;
  });

  return (
    <mesh ref={meshRef} position={position} rotation={rotation} castShadow>
      {children}
    </mesh>
  );
});
