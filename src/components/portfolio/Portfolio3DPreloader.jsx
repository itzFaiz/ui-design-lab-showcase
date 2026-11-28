"use client";

import { useProgress } from "@react-three/drei";
import { useEffect, useState } from "react";

export default function Portfolio3DPreloader() {
  const { active, progress, errors } = useProgress();
  const [dismissed, setDismissed] = useState(true);
  const roundedProgress = Math.round(progress);
  const isComplete = roundedProgress >= 100 && !active;
  const visible = active || !dismissed;

  useEffect(() => {
    if (active) {
      const timeoutId = window.setTimeout(() => setDismissed(false), 0);
      return () => window.clearTimeout(timeoutId);
    }

    if (isComplete) {
      const timeoutId = window.setTimeout(() => setDismissed(true), 550);
      return () => window.clearTimeout(timeoutId);
    }

    return undefined;
  }, [active, isComplete]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] grid place-items-center bg-black/30 px-4 backdrop-blur-sm transition-opacity duration-500 ${
        isComplete ? "opacity-0" : "opacity-100"
      }`}
      aria-live="polite"
      aria-busy={active}
    >
      <div className="w-[min(22rem,calc(100vw-2rem))] border border-white/25 bg-white/15 p-5 text-center text-white shadow-2xl backdrop-blur-xl">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-white/70">
          Preparing 3D portfolio
        </p>
        <strong className="mt-3 block text-5xl font-black leading-none">
          {roundedProgress}%
        </strong>
        {errors.length > 0 ? (
          <span className="mt-3 block text-sm font-bold text-rose-100">
            {errors.length} asset issue{errors.length === 1 ? "" : "s"} detected
          </span>
        ) : (
          <span className="mt-3 block text-sm font-bold text-white/70">
            Compiling interactive scene
          </span>
        )}
      </div>
    </div>
  );
}
