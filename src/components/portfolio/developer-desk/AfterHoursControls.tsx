"use client";

import { Moon, Sun, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./DeveloperDesk.module.css";

export function AfterHoursControls({ active, onChange }: { active: boolean; onChange: (value: boolean) => void }) {
  const [sound, setSound] = useState(false);
  const [error, setError] = useState("");
  const audio = useRef<AudioContext | null>(null);
  function stopAudio() { const context = audio.current; audio.current = null; if (context && context.state !== "closed") void context.close().catch(() => {}); }
  useEffect(() => {
    const reset = () => setSound(false);
    if (!active) { stopAudio(); reset(); }
    return stopAudio;
  }, [active]);

  async function toggleSound() {
    if (audio.current) { stopAudio(); setSound(false); return; }
    try {
      const context = new AudioContext(); audio.current = context;
      const volume = context.createGain(); volume.gain.value = 0.012; volume.connect(context.destination);
      [130.81, 196].forEach(frequency => { const tone = context.createOscillator(); tone.type = "sine"; tone.frequency.value = frequency; tone.connect(volume); tone.start(); });
      await context.resume(); if (audio.current === context) { setSound(true); setError(""); }
    } catch { stopAudio(); setSound(false); setError("Audio unavailable in this browser."); }
  }
  return <div className={styles.afterControls}>
    <button type="button" aria-label={active ? "Leave after hours" : "Enter after hours"} title={active ? "Back to daytime" : "After hours"} aria-pressed={active} onClick={() => onChange(!active)}>{active ? <Sun size={16} /> : <Moon size={16} />}</button>
    {active && <button type="button" aria-label={sound ? "Mute ambient sound" : "Enable ambient sound"} title={sound ? "Mute ambient sound" : "Enable ambient sound"} aria-pressed={sound} onClick={() => void toggleSound()}>{sound ? <Volume2 size={16} /> : <VolumeX size={16} />}</button>}
    {error && <span className={styles.audioError} role="status">{error}</span>}
  </div>;
}
