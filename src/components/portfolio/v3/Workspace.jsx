"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

export const Workspace = forwardRef(function Workspace({ onReady }, ref) {
  const rootRef = useRef(null);
  const deskRef = useRef(null);
  const monitorRef = useRef(null);
  const lightRef = useRef(null);
  const projectBlocksRef = useRef([]);
  const contactRingRef = useRef(null);

  useImperativeHandle(
    ref,
    () => ({
      get root() {
        return rootRef.current;
      },
      get monitor() {
        return monitorRef.current;
      },
      get desk() {
        return deskRef.current;
      },
      get light() {
        return lightRef.current;
      },
      get projectBlocks() {
        return projectBlocksRef.current;
      },
      get contactRing() {
        return contactRingRef.current;
      },
    }),
    []
  );

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  return (
    <group ref={rootRef} position={[0, -0.35, 0]} rotation={[0.08, -0.35, 0]} dispose={null}>
      <mesh ref={deskRef} position={[0, -0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[4, 0.1, 2]} />
        <meshStandardMaterial color="#8b5f43" roughness={0.72} />
      </mesh>

      <group ref={monitorRef} position={[0.15, 0.02, -0.28]}>
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[1.6, 1, 0.05]} />
          <meshStandardMaterial color="#242c2f" roughness={0.48} />
        </mesh>

        <mesh position={[0, 0.4, 0.031]}>
          <boxGeometry args={[1.38, 0.78, 0.018]} />
          <meshStandardMaterial color="#9ccbc4" emissive="#5c9f99" emissiveIntensity={0.32} roughness={0.34} />
        </mesh>

        <mesh position={[0, -0.17, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 0.48, 12]} />
          <meshStandardMaterial color="#242c2f" roughness={0.5} />
        </mesh>

        <mesh position={[0, -0.43, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.4, 0.06, 18]} />
          <meshStandardMaterial color="#242c2f" roughness={0.56} />
        </mesh>
      </group>

      {[
        [-1.25, 0.15, -0.45, "#d66f4f"],
        [-1.62, 0.02, 0.08, "#6d9f91"],
        [-1.08, 0.32, 0.4, "#3f6670"],
      ].map(([x, y, z, color], index) => (
        <mesh
          key={color}
          ref={(node) => {
            projectBlocksRef.current[index] = node;
          }}
          position={[x, y, z]}
          rotation={[0.18, index * 0.4, -0.08]}
          castShadow
        >
          <boxGeometry args={[0.32, 0.32, 0.32]} />
          <meshStandardMaterial color={color} roughness={0.45} />
        </mesh>
      ))}

      <mesh ref={contactRingRef} position={[0.2, 0.58, -0.48]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.95, 0.025, 10, 72]} />
        <meshStandardMaterial color="#fff0cf" emissive="#f5b95d" emissiveIntensity={1.4} roughness={0.2} />
      </mesh>

      <pointLight ref={lightRef} position={[0.1, 1.45, 1.8]} intensity={2.1} color="#ffd49b" />
    </group>
  );
});
