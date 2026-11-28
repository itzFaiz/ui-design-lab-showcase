"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr, Bvh, OrthographicCamera } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

export default function FactoryCanvas({ scrollerRef }) {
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
      <Canvas dpr={[1, 1.6]} gl={{ antialias: true, alpha: true }} shadows resize={{ scroll: false, debounce: 0 }}>
        <color attach="background" args={["#e8dece"]} />
        <OrthographicCamera makeDefault position={[5, 5, 5]} zoom={82} near={0.1} far={100} />
        <ambientLight intensity={0.82} />
        <directionalLight
          position={[3.4, 6.2, 4.6]}
          intensity={3}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-camera-near={0.5}
          shadow-camera-far={18}
          shadow-bias={-0.0007}
        />
        <pointLight position={[-4, 2, 3]} intensity={0.75} color="#f4b15f" />
        <AdaptiveDpr pixelated />
        <Bvh firstHitOnly>
          <FactoryLine scrollerRef={scrollerRef} />
        </Bvh>
      </Canvas>
    </div>
  );
}

function FactoryLine({ scrollerRef }) {
  const beltRef = useRef(null);
  const gearRefs = useRef([]);
  const crateRefs = useRef([]);
  const beltStripeRef = useRef(null);

  useFrame(({ clock }) => {
    if (!beltStripeRef.current) return;

    beltStripeRef.current.position.x = Math.sin(clock.getElapsedTime() * 1.4) * 0.08;
  });

  useLayoutEffect(() => {
    let context;
    const timeoutId = window.setTimeout(() => {
      const scroller = scrollerRef?.current;
      const factory = {
        belt: beltRef.current,
        gears: gearRefs.current.filter(Boolean),
        crates: crateRefs.current.filter(Boolean),
      };

      if (!scroller || !factory.belt || factory.gears.length === 0 || factory.crates.length === 0) return;

      context = gsap.context(() => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: scroller,
            scroller,
            start: "top top",
            end: () => `+=${scroller.scrollHeight - scroller.clientHeight}`,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        timeline
          .to(factory.belt.position, { x: 0.16, ease: "none" }, 0)
          .to(factory.gears.map((gear) => gear.rotation), { z: Math.PI * 2.8, ease: "none", stagger: 0.03 }, 0)
          .to(factory.crates[0].position, { x: -0.35, y: 0.42, z: 0.1, ease: "power1.inOut" }, 0.18)
          .to(factory.crates[0].rotation, { y: Math.PI * 0.45, ease: "none" }, 0.18)
          .to(factory.crates[1].position, { x: 0.08, y: 0.52, z: 0.02, ease: "power1.inOut" }, 0.45)
          .to(factory.crates[1].rotation, { y: Math.PI * 0.7, ease: "none" }, 0.45)
          .to(factory.crates[2].position, { x: 0.58, y: 0.62, z: -0.08, ease: "power1.inOut" }, 0.72)
          .to(factory.crates[2].rotation, { y: Math.PI, ease: "none" }, 0.72);

        ScrollTrigger.refresh(true);
      }, scroller);
    }, 100);

    return () => {
      window.clearTimeout(timeoutId);
      context?.revert();
    };
  }, [scrollerRef]);

  return (
    <group position={[0.8, -0.58, 0]} rotation={[0, -0.24, 0]}>
      <mesh ref={beltRef} position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[6, 0.1, 1.2]} />
        <meshStandardMaterial metalness={0.85} roughness={0.25} color="#e5e7eb" />
      </mesh>

      <group ref={beltStripeRef} position={[0, 0.08, 0]}>
        {[-2.2, -1.1, 0, 1.1, 2.2].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, -0.38]}>
            <boxGeometry args={[0.08, 0.025, 1.24]} />
            <meshStandardMaterial metalness={0.85} roughness={0.25} color="#e5e7eb" />
          </mesh>
        ))}
      </group>

      {[-2.45, 0, 2.45].map((x, index) => (
        <mesh
          key={x}
          ref={(node) => {
            gearRefs.current[index] = node;
          }}
          position={[x, -0.42, 0.72]}
          rotation={[Math.PI / 2, 0, index * 0.25]}
          castShadow
        >
          <cylinderGeometry args={[0.34, 0.34, 0.18, 18]} />
          <meshStandardMaterial metalness={0.85} roughness={0.25} color="#e5e7eb" />
        </mesh>
      ))}

      {[
        [-2.35, 0.34, -0.08, "#cc6b49"],
        [-0.72, 0.34, 0.1, "#6d8c84"],
        [1.24, 0.34, -0.04, "#d9aa54"],
      ].map(([x, y, z, color], index) => (
        <group
          key={color}
          ref={(node) => {
            crateRefs.current[index] = node;
          }}
          position={[x, y, z]}
          rotation={[0, index * 0.12, 0]}
        >
          <mesh castShadow>
            <boxGeometry args={[0.72, 0.56, 0.72]} />
            <meshStandardMaterial metalness={0.85} roughness={0.25} color="#e5e7eb" />
          </mesh>
          <mesh position={[0, 0.295, 0]} castShadow>
            <boxGeometry args={[0.78, 0.035, 0.78]} />
            <meshStandardMaterial metalness={0.85} roughness={0.25} color="#e5e7eb" />
          </mesh>
        </group>
      ))}

      <mesh position={[0, -0.12, 0]} receiveShadow>
        <boxGeometry args={[7.1, 0.08, 1.75]} />
        <meshStandardMaterial metalness={0.85} roughness={0.25} color="#e5e7eb" />
      </mesh>
    </group>
  );
}
