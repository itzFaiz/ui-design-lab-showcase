"use client";

import { Crown, Glasses, Hand, Headphones, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./DeveloperDesk.module.css";
import MeshyRobot from "./MeshyRobot";

const colors = ["#62a18c", "#b9cbff", "#ffc3d0", "#f4f4f0"];

type Activity = "idle" | "curious" | "focused" | "building" | "tinkering" | "sleeping";

export function DeskAvatar({ celebration, activity, mutedMotion, powered, unlocked = false }: { celebration: number; activity: Activity; mutedMotion: boolean; powered: boolean; unlocked?: boolean }) {
  const [color, setColor] = useState(colors[0]);
  const [accessory, setAccessory] = useState<"none" | "glasses" | "headphones" | "crown">("headphones");
  const [returning, setReturning] = useState(false);
  const [restored, setRestored] = useState(false);
  const [happy, setHappy] = useState(false);
  const [cheering, setCheering] = useState(false);
  const visited = useRef<boolean | null>(null);
  useEffect(() => {
    const restore = () => {
      try {
        if (visited.current === null) visited.current = localStorage.getItem("portfolio-v7-visited") === "yes";
        setReturning(visited.current);
        localStorage.setItem("portfolio-v7-visited", "yes");
        const saved = JSON.parse(localStorage.getItem("portfolio-v7-avatar") || "null");
        if (saved && colors.includes(saved.color)) setColor(saved.color);
        else if (saved?.color === "#d5ef78" || saved?.color === "#f6c844") setColor(colors[0]);
        if (saved && ["none", "glasses", "headphones", "crown"].includes(saved.accessory)) setAccessory(saved.accessory);
      } catch { /* Personalization still works without storage. */ }
      setRestored(true);
    };
    restore();
  }, []);
  useEffect(() => {
    if (!restored) return;
    try { localStorage.setItem("portfolio-v7-avatar", JSON.stringify({ color, accessory })); } catch { /* Keep preferences for this visit. */ }
  }, [color, accessory, restored]);
  const mood = activity === "building" ? "building" : cheering ? "celebrating" : activity;
  const visibleAccessory = mood === "focused" ? "glasses" : accessory === "crown" && !unlocked ? "none" : accessory;
  const speech = mood === "sleeping" ? "One more commit... tomorrow." : mood === "building" ? "Shh... compiling good things." : mood === "celebrating" ? "Another one shipped!" : mood === "focused" ? "Glasses on. Let's code." : mood === "curious" ? "Ooh, that one's a favorite." : mood === "tinkering" ? "Just tightening a few pixels." : happy ? "Hey, nice to meet you!" : "All systems curious.";

  useEffect(() => {
    if (!celebration) return;
    const cheer = () => setCheering(true);
    cheer();
    const timer = setTimeout(() => setCheering(false), 4200);
    return () => clearTimeout(timer);
  }, [celebration]);

  return <section className={`${styles.panel} ${styles.avatarPanel}`} aria-label="Developer avatar" style={{ "--robot": color } as CSSProperties}>
    <div className={styles.panelHeading}><span><span className={styles.statusDot} />human behind the code</span><span className={styles.mono}>01</span></div>
    <div className={styles.avatarIntro}><h2>{returning ? "Welcome back" : "Hey, I'm Faizan"}<span>.</span></h2><p>A frontend developer with a thing<br />for interfaces that feel alive.</p></div>
    <div className={styles.robotStage} data-mood={mood} data-powered={powered} data-happy={happy || mood === "celebrating"} data-motion={!mutedMotion}>
      <MeshyRobot color={color} accessory={visibleAccessory} mood={mood} happy={happy} mutedMotion={mutedMotion} powered={powered} onHello={() => setHappy(value => !value)} />
      <button className={styles.robotHello} type="button" aria-label="Say hello to the robot" title="Say hello" aria-pressed={happy} onClick={() => setHappy(value => !value)}><Hand size={19} /></button>
      <span className={styles.speech}>{speech}</span>
    </div>
    <div className={styles.avatarControls}>
      <div className={styles.swatches} aria-label="Robot color">{colors.map((item, index) => <button key={item} type="button" title={["Jade", "Periwinkle", "Rose", "Chalk"][index]} aria-label={`${["Jade", "Periwinkle", "Rose", "Chalk"][index]} robot`} aria-pressed={color === item} onClick={() => setColor(item)} style={{ backgroundColor: item }} />)}</div>
      <div className={styles.accessories}>
        <button type="button" aria-label="Glasses" title="Glasses" aria-pressed={accessory === "glasses"} onClick={() => setAccessory(accessory === "glasses" ? "none" : "glasses")}><Glasses size={20} /></button>
        <button type="button" aria-label="Headphones" title="Headphones" aria-pressed={accessory === "headphones"} onClick={() => setAccessory(accessory === "headphones" ? "none" : "headphones")}><Headphones size={19} /></button>
        {unlocked && <button type="button" aria-label="Explorer crown" title="Explorer crown" aria-pressed={accessory === "crown"} onClick={() => setAccessory(accessory === "crown" ? "none" : "crown")}><Crown size={19} /></button>}
        <button type="button" aria-label="Reset avatar" title="Reset avatar" onClick={() => { setAccessory("headphones"); setColor(colors[0]); setHappy(false); }}><RotateCcw size={17} /></button>
      </div>
    </div>
  </section>;
}
