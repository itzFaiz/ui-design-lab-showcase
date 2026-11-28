"use client";

import { Lightbulb, LightbulbOff } from "lucide-react";
import { motion, useAnimationControls } from "motion/react";
import { useRef, useState } from "react";
import styles from "./DeveloperDesk.module.css";

export function PullCord({ dark, mutedMotion, onToggle }: { dark: boolean; mutedMotion: boolean; onToggle: () => void }) {
  const thread = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const [pulling, setPulling] = useState(false);
  const cord = useAnimationControls();
  const grip = useAnimationControls();

  async function pull() {
    if (busy.current) return;
    if (mutedMotion) { onToggle(); return; }
    busy.current = true;
    setPulling(true);
    const stretch = 1 + 32 / (thread.current?.offsetHeight || 220);
    try {
      void cord.start({ scaleY: stretch, transition: { duration: .16, ease: "easeOut" } });
      await grip.start({ y: 32, transition: { duration: .16, ease: "easeOut" } });
      onToggle();
      void cord.start({ scaleY: [stretch, .96, 1], transition: { duration: .38, times: [0, .65, 1], ease: "easeOut" } });
      await grip.start({ y: [32, -4, 0], transition: { duration: .38, times: [0, .65, 1], ease: "easeOut" } });
    } finally { busy.current = false; setPulling(false); }
  }

  return <div className={styles.pullCord} data-dark={dark} data-pulling={pulling}>
    <span className={styles.cordMount} aria-hidden="true" />
    <motion.span ref={thread} className={styles.cordThread} animate={cord} initial={false} aria-hidden="true" />
    <motion.button type="button" className={styles.cordButton} animate={grip} initial={false} aria-label={dark ? "Turn lights on" : "Turn lights off"} title={dark ? "Pull to turn lights on" : "Pull to turn lights off"} aria-pressed={dark} aria-disabled={pulling} onClick={() => void pull()}>
      <span className={styles.cordGrip}>{dark ? <LightbulbOff size={16} /> : <Lightbulb size={16} />}</span>
    </motion.button>
  </div>;
}
