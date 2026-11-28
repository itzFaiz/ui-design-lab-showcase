"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrthographicCamera, useGLTF, useProgress } from "@react-three/drei";
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Box3, Group, MathUtils, Mesh, MeshStandardMaterial, Vector3 } from "three";
import styles from "./DeveloperDesk.module.css";

type Props = { color: string; accessory: "none" | "glasses" | "headphones" | "crown"; mood: string; happy: boolean; mutedMotion: boolean; powered: boolean; onHello: () => void };
const MODEL_URL = "/portfolio-v7-meshy-robot.glb";

function Camera() {
  const size = useThree(state => state.size);
  return <OrthographicCamera makeDefault position={[0, 0, 7]} zoom={Math.min(size.width / 3.6, size.height / 3.6)} near={.1} far={40} />;
}

function RenderLoop({ enabled }: { enabled: boolean }) {
  const invalidate = useThree(state => state.invalidate);
  useEffect(() => {
    if (!enabled) return;
    // This dense imported mesh does not need a display-refresh-rate render loop.
    const timer = setInterval(invalidate, 1000 / 24);
    return () => clearInterval(timer);
  }, [enabled, invalidate]);
  return null;
}

function Accessories({ accessory }: Pick<Props, "accessory">) {
  if (accessory === "glasses") return <group position={[0, .25, .94]}>
    {[-1, 1].map(side => <mesh key={side} position={[side * .4, 0, 0]}><torusGeometry args={[.29, .018, 8, 40]} /><meshStandardMaterial color="#46566c" metalness={.5} roughness={.35} /></mesh>)}
    <mesh><boxGeometry args={[.23, .028, .03]} /><meshStandardMaterial color="#46566c" /></mesh>
  </group>;
  if (accessory === "headphones") return <group position={[0, .4, -.07]}>
    <mesh><torusGeometry args={[1.01, .035, 8, 40, Math.PI]} /><meshStandardMaterial color="#3c414b" /></mesh>
    {[-1, 1].map(side => <mesh key={side} position={[side * 1.01, 0, 0]}><boxGeometry args={[.09, .35, .3]} /><meshStandardMaterial color="#3c414b" roughness={.5} /></mesh>)}
  </group>;
  if (accessory === "crown") return <group position={[0, 1.33, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.25, .035, 8, 32]} /><meshStandardMaterial color="#f3cc65" metalness={.5} roughness={.3} /></mesh>
    {[-1, 0, 1].map(side => <mesh key={side} position={[side * .17, .12, .17]}><coneGeometry args={[.07, .23, 4]} /><meshStandardMaterial color="#f3cc65" metalness={.5} roughness={.3} /></mesh>)}
  </group>;
  return null;
}

function Model({ color, accessory, mood, happy, mutedMotion, powered, onHello }: Props) {
  const { scene } = useGLTF(MODEL_URL, false);
  const invalidate = useThree(state => state.invalidate);
  const pose = useRef<Group>(null);
  const elapsed = useRef(0);
  const model = useMemo(() => {
    const copy = scene.clone(true);
    const bounds = new Box3().setFromObject(copy);
    const center = bounds.getCenter(new Vector3());
    const scale = 2.65 / bounds.getSize(new Vector3()).y;
    copy.scale.setScalar(scale);
    copy.position.copy(center.multiplyScalar(-scale));
    copy.traverse(object => {
      if (object instanceof Mesh) {
        object.material = Array.isArray(object.material) ? object.material.map(material => material.clone()) : object.material.clone();
      }
    });
    return copy;
  }, [scene]);
  useEffect(() => {
    // Keep the original baked texture for the default palette; tint only selected variants.
    model.traverse(object => {
      if (!(object instanceof Mesh)) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach(material => {
        if (material instanceof MeshStandardMaterial) material.color.set(color === "#62a18c" ? "#ffffff" : color);
      });
    });
    invalidate();
  }, [model, color, invalidate]);
  useEffect(() => () => {
    model.traverse(object => {
      if (object instanceof Mesh) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => material.dispose());
      }
    });
  }, [model]);
  useFrame(({ pointer }, delta) => {
    if (!pose.current || mutedMotion) return;
    elapsed.current += Math.min(delta, .05);
    const t = elapsed.current;
    const cheering = happy || mood === "celebrating";
    const sleeping = mood === "sleeping";
    const blend = 1 - Math.exp(-delta * 5);
    pose.current.rotation.y = MathUtils.lerp(pose.current.rotation.y, pointer.x * .16, blend);
    pose.current.rotation.x = MathUtils.lerp(pose.current.rotation.x, sleeping ? .12 : -pointer.y * .04, blend);
    pose.current.rotation.z = MathUtils.lerp(pose.current.rotation.z, cheering ? Math.sin(t * 5) * .055 : mood === "curious" ? -.045 : 0, blend);
    pose.current.position.y = cheering ? Math.abs(Math.sin(t * 4)) * .1 : sleeping ? -.04 : Math.sin(t * (powered ? 2 : 1.4)) * .025;
  });
  return <group ref={pose} onClick={event => { event.stopPropagation(); onHello(); }}>
    <primitive object={model} dispose={null} />
    <Accessories accessory={accessory} />
  </group>;
}

class RobotBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p className={styles.robotFallback}>Robot preview unavailable. Please reload to try again.</p> : this.props.children; }
}

export default function MeshyRobot(props: Props) {
  const { active } = useProgress();
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (container.current) observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={container} className={styles.realisticRobot} data-accessory={props.accessory} data-renderer="three" data-model="meshy">
    <RobotBoundary><Canvas orthographic dpr={[1, 1.5]} frameloop="demand" gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} role="img" aria-label="Faizan's Meshy robot" fallback={<p className={styles.robotFallback}>3D preview requires WebGL.</p>}>
      <Camera />
      <RenderLoop enabled={visible && !props.mutedMotion} />
      <ambientLight intensity={1.6} />
      <directionalLight position={[-3, 5, 5]} intensity={2} />
      <directionalLight position={[3, 1, 3]} intensity={.6} />
      <Suspense fallback={null}><Model {...props} /></Suspense>
    </Canvas></RobotBoundary>
    {active && <span className={styles.meshyLoading} role="status">Loading robot...</span>}
  </div>;
}
