"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

export type SequenceCanvasHandle = {
  getDebugStats: () => {
    drawnSrc: string;
    loadedCount: number;
    requestedFrame: number;
  };
  renderFrame: (frame: number) => void;
};

type FocalPoint = {
  x: number;
  y: number;
};

type SequenceCanvasProps = {
  basePath: string;
  extension: string;
  fallbackSrc: string;
  totalFrames: number;
  desktopFocal?: FocalPoint;
  mobileFocal?: FocalPoint;
  onFirstFrameReady?: () => void;
};

const MAX_DPR = 1.75;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function frameSrc(basePath: string, extension: string, frame: number) {
  return `${basePath}/frame-${String(frame + 1).padStart(3, "0")}.${extension}`;
}

function getCoverRect(
  canvasWidth: number,
  canvasHeight: number,
  imageWidth: number,
  imageHeight: number,
  focal: FocalPoint
) {
  const scale = Math.max(canvasWidth / imageWidth, canvasHeight / imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;

  return {
    x: (canvasWidth - width) * focal.x,
    y: (canvasHeight - height) * focal.y,
    width,
    height,
  };
}

export const SequenceCanvas = forwardRef<SequenceCanvasHandle, SequenceCanvasProps>(
  function SequenceCanvas(
    {
      basePath,
      extension,
      fallbackSrc,
      totalFrames,
      desktopFocal = { x: 0.5, y: 0.5 },
      mobileFocal = { x: 0.74, y: 0.5 },
      onFirstFrameReady,
    },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const imagesRef = useRef<Array<HTMLImageElement | undefined>>([]);
    const pendingRef = useRef<Set<number>>(new Set());
    const requestedFrameRef = useRef(0);
    const rafRef = useRef<number | null>(null);
    const firstFrameNotifiedRef = useRef(false);
    const debugStatsRef = useRef({
      drawnSrc: "",
      loadedCount: 0,
      requestedFrame: 0,
    });
    const [, setFirstFrameReady] = useState(false);

    const draw = useCallback(
      (requestedFrame: number) => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");
        if (!canvas || !context) return;

        const frame = clamp(Math.round(requestedFrame), 0, totalFrames - 1);
        requestedFrameRef.current = frame;
        debugStatsRef.current.requestedFrame = frame;

        const exactImage = imagesRef.current[frame];
        let image = exactImage;

        if (!image) {
          for (let offset = 1; offset < totalFrames; offset += 1) {
            image = imagesRef.current[frame - offset] ?? imagesRef.current[frame + offset];
            if (image) break;
          }
        }

        if (!image) return;

        context.clearRect(0, 0, canvas.width, canvas.height);
        const focal = window.innerWidth < 720 ? mobileFocal : desktopFocal;
        const rect = getCoverRect(canvas.width, canvas.height, image.width, image.height, focal);
        context.drawImage(image, rect.x, rect.y, rect.width, rect.height);
        debugStatsRef.current.drawnSrc = image.currentSrc || image.src;
      },
      [desktopFocal, mobileFocal, totalFrames]
    );

    const renderFrame = useCallback(
      (frame: number) => {
        requestedFrameRef.current = frame;
        if (rafRef.current) return;

        rafRef.current = window.requestAnimationFrame(() => {
          rafRef.current = null;
          draw(requestedFrameRef.current);
        });
      },
      [draw]
    );

    useImperativeHandle(
      ref,
      () => ({
        getDebugStats: () => debugStatsRef.current,
        renderFrame,
      }),
      [renderFrame]
    );

    useEffect(() => {
      const resize = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
        const width = window.innerWidth;
        const height = window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        renderFrame(requestedFrameRef.current);
      };

      resize();
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }, [renderFrame]);

    useEffect(() => {
      let cancelled = false;

      const loadFrame = (frame: number) => {
        if (frame < 0 || frame >= totalFrames) return;
        if (imagesRef.current[frame] || pendingRef.current.has(frame)) return;

        pendingRef.current.add(frame);
        const image = new Image();
        image.decoding = "async";
        const markLoaded = () => {
          if (cancelled) return;
          if (imagesRef.current[frame]) return;

          pendingRef.current.delete(frame);
          imagesRef.current[frame] = image;
          debugStatsRef.current.loadedCount = imagesRef.current.filter(Boolean).length;
          if (frame === 0 && !firstFrameNotifiedRef.current) {
            firstFrameNotifiedRef.current = true;
            setFirstFrameReady(true);
            onFirstFrameReady?.();
          }

          renderFrame(requestedFrameRef.current);
        };
        image.onload = markLoaded;
        image.onerror = () => {
          pendingRef.current.delete(frame);
          if (process.env.NODE_ENV !== "production") {
            console.warn(`Failed to load sequence frame ${frame + 1}: ${image.src}`);
          }
        };
        image.src = frameSrc(basePath, extension, frame);

        if (image.complete && image.naturalWidth > 0) {
          markLoaded();
        } else {
          void image.decode?.().then(markLoaded).catch(() => undefined);
        }
      };

      const loadRange = (start: number, end: number) => {
        for (let frame = start; frame <= Math.min(end, totalFrames - 1); frame += 1) {
          loadFrame(frame);
        }
      };

      loadFrame(0);
      window.setTimeout(() => loadRange(1, 14), 80);
      window.setTimeout(() => loadRange(15, 39), 260);
      window.setTimeout(() => loadRange(40, totalFrames - 1), 520);

      return () => {
        cancelled = true;
        if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      };
    }, [basePath, extension, onFirstFrameReady, renderFrame, totalFrames]);

    return (
      <div className="sequence-canvas">
        {/* eslint-disable-next-line @next/next/no-img-element -- Static fallback stays behind the canvas until frames draw. */}
        <img className="sequence-fallback" src={fallbackSrc} alt="" aria-hidden="true" />
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
    );
  }
);
