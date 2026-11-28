"use client";

import { useEffect, useRef, useState } from "react";

// Render the target route at a fixed desktop size, then scale it down to
// fit the thumbnail via CSS transform — a live iframe screenshot that
// stays responsive without re-rendering the source page at every size.
const PREVIEW_WIDTH = 1440;
const PREVIEW_HEIGHT = 900;

export function LivePreview({ src }: { src: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => setScale(el.clientWidth / PREVIEW_WIDTH);
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-muted">
      {scale ? (
        <iframe
          src={src}
          tabIndex={-1}
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute top-0 left-0 origin-top-left border-0"
          style={{
            width: PREVIEW_WIDTH,
            height: PREVIEW_HEIGHT,
            transform: `scale(${scale})`,
          }}
        />
      ) : null}
    </div>
  );
}
