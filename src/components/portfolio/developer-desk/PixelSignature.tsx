"use client";

import { Download, Eraser, Paintbrush, Pencil, Save, Trash2, Undo2 } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import styles from "./DeveloperDesk.module.css";

const SIZE = 16;
const palette = ["#28382e", "#d5ef78", "#f3a5bb", "#98b6f0", "#ffffff", "#e7ba58"];
export type Signature = { id: string; name: string; pixels: string[] };
function draw(context: CanvasRenderingContext2D, pixels: string[], scale: number) {
  context.clearRect(0, 0, SIZE * scale, SIZE * scale);
  pixels.forEach((color, i) => { if (color) { context.fillStyle = color; context.fillRect((i % SIZE) * scale, Math.floor(i / SIZE) * scale, scale, scale); } });
}

function SignaturePreview({ pixels, label }: { pixels: string[]; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const context = ref.current?.getContext("2d"); if (context) draw(context, pixels, 1); }, [pixels]);
  return <canvas ref={ref} width={SIZE} height={SIZE} role="img" aria-label={label} />;
}

export function PixelSignature({ onSelect, onRestore }: { onSelect?: (signature: Signature | null) => void; onRestore?: (signature: Signature | null) => void }) {
  const [pixels, setPixels] = useState<string[]>(Array(SIZE * SIZE).fill(""));
  const [color, setColor] = useState(palette[0]);
  const [erasing, setErasing] = useState(false);
  const [history, setHistory] = useState<string[][]>([]);
  const [name, setName] = useState("");
  const [saved, setSaved] = useState<Signature[]>([]);
  const [status, setStatus] = useState("");
  const [cursor, setCursor] = useState({ x: 7, y: 7 });
  const [keyboard, setKeyboard] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef(pixels);
  const stroke = useRef<string[] | null>(null);
  const last = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => { const context = canvas.current?.getContext("2d"); if (context) draw(context, pixels, 1); }, [pixels]);
  useEffect(() => {
    const restore = () => {
      try {
        const data: unknown = JSON.parse(localStorage.getItem("portfolio-v7-signatures") || "[]");
        if (Array.isArray(data)) {
          const valid = data.filter((item): item is Signature => typeof item?.id === "string" && typeof item?.name === "string" && Array.isArray(item?.pixels) && item.pixels.length === SIZE * SIZE && item.pixels.every((value: unknown) => value === "" || (typeof value === "string" && palette.includes(value)))).slice(0, 6);
          setSaved(valid); onRestore?.(valid[0] || null);
        }
      } catch { /* Invalid or unavailable local storage leaves an empty guestbook. */ }
    };
    restore();
  }, [onRestore]);

  function update(next: string[]) { current.current = next; setPixels(next); }
  function remember(snapshot: string[]) { setHistory(previous => [...previous.slice(-29), snapshot]); }
  function paint(x: number, y: number) {
    const next = [...current.current]; next[y * SIZE + x] = erasing ? "" : color; update(next);
  }
  function point(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: Math.max(0, Math.min(SIZE - 1, Math.floor((event.clientX - rect.left) / rect.width * SIZE))), y: Math.max(0, Math.min(SIZE - 1, Math.floor((event.clientY - rect.top) / rect.height * SIZE))) };
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (!stroke.current) return;
    const target = point(event); const previous = last.current || target;
    const steps = Math.max(Math.abs(target.x - previous.x), Math.abs(target.y - previous.y), 1);
    const next = [...current.current];
    for (let i = 0; i <= steps; i++) { const x = Math.round(previous.x + (target.x - previous.x) * i / steps); const y = Math.round(previous.y + (target.y - previous.y) * i / steps); next[y * SIZE + x] = erasing ? "" : color; }
    update(next); last.current = target;
  }
  function endStroke() { if (stroke.current) remember(stroke.current); stroke.current = null; last.current = null; }
  function download() {
    const output = document.createElement("canvas"); output.width = output.height = 512;
    const context = output.getContext("2d"); if (!context) return;
    draw(context, current.current, 32);
    const link = document.createElement("a"); link.download = "my-pixel-signature.png"; link.href = output.toDataURL("image/png"); link.click();
  }
  function save() {
    const next = [{ id: crypto.randomUUID(), name: name.trim().slice(0, 24) || "Anonymous dev", pixels: [...current.current] }, ...saved].slice(0, 6);
    onSelect?.(next[0]);
    try { localStorage.setItem("portfolio-v7-signatures", JSON.stringify(next)); setSaved(next); setStatus("Signature saved on this device."); }
    catch { setStatus("Storage unavailable. Download your signature instead."); }
  }
  return <section id="pixel-signature" className={`${styles.panel} ${styles.signaturePanel}`} aria-label="Pixel signature board">
    <div className={styles.panelHeading}><span><Pencil size={15} />leave a little mark</span><span className={styles.mono}>LOCAL GUESTBOOK</span></div>
    <div className={styles.signatureLayout}><div>
      <div className={styles.pixelBoard}>
        <canvas ref={canvas} width={SIZE} height={SIZE} tabIndex={0} role="img" aria-label="Pixel drawing canvas" onFocus={() => setKeyboard(true)} onBlur={() => setKeyboard(false)}
          onPointerDown={event => { if (event.button !== 0) return; setKeyboard(false); event.currentTarget.setPointerCapture(event.pointerId); stroke.current = [...current.current]; last.current = point(event); paint(last.current.x, last.current.y); }}
          onPointerMove={move} onPointerUp={endStroke} onPointerCancel={endStroke} onLostPointerCapture={endStroke}
          onKeyDown={event => {
            if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Enter"].includes(event.key)) {
              event.preventDefault(); setKeyboard(true);
              if (event.key === " " || event.key === "Enter") { remember([...current.current]); paint(cursor.x, cursor.y); }
              else setCursor(value => ({ x: Math.max(0, Math.min(15, value.x + (event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0))), y: Math.max(0, Math.min(15, value.y + (event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0))) }));
            }
          }} />
        {keyboard && <span className={styles.pixelCursor} style={{ left: `${cursor.x / SIZE * 100}%`, top: `${cursor.y / SIZE * 100}%` }} />}
      </div>
      <div className={styles.pixelPalette} aria-label="Pixel colors">{palette.map((item, i) => <button key={item} type="button" aria-label={`${["Charcoal", "Lime", "Rose", "Blue", "White", "Gold"][i]} ink`} title={["Charcoal", "Lime", "Rose", "Blue", "White", "Gold"][i]} aria-pressed={color === item && !erasing} onClick={() => { setColor(item); setErasing(false); }} style={{ backgroundColor: item }} />)}</div>
    </div><div className={styles.signatureActions}>
      <h2>A tiny signature.<br /> Entirely you.</h2>
      <div className={styles.drawingTools}><button type="button" title="Paintbrush" aria-label="Paintbrush" aria-pressed={!erasing} onClick={() => setErasing(false)}><Paintbrush size={17} /></button><button type="button" title="Eraser" aria-label="Eraser" aria-pressed={erasing} onClick={() => setErasing(true)}><Eraser size={17} /></button><button type="button" title="Undo stroke" aria-label="Undo stroke" disabled={!history.length} onClick={() => { update(history[history.length - 1]); setHistory(previous => previous.slice(0, -1)); }}><Undo2 size={17} /></button><button type="button" title="Clear drawing" aria-label="Clear drawing" disabled={!pixels.some(Boolean)} onClick={() => { remember([...current.current]); update(Array(SIZE * SIZE).fill("")); }}><Trash2 size={17} /></button><button type="button" title="Download PNG" aria-label="Download PNG" disabled={!pixels.some(Boolean)} onClick={download}><Download size={17} /></button></div>
      <label className={styles.signatureName}>Signature name<input value={name} maxLength={24} onChange={event => setName(event.target.value)} placeholder="Anonymous dev" /></label>
      <button className={styles.modalAction} type="button" onClick={save} disabled={!pixels.some(Boolean)}><Save size={14} />Save on this device</button>
      <p className={styles.toolNote} role="status">{status || "16 x 16 pixels / PNG export"}</p>
    </div></div>
    {saved.length > 0 && <div className={styles.signatureGallery} aria-label="Saved signatures">{saved.map(item => <button type="button" key={item.id} aria-label={`Load ${item.name}`} title={`Load ${item.name}`} onClick={() => { remember([...current.current]); update([...item.pixels]); setName(item.name); onSelect?.(item); }}><SignaturePreview pixels={item.pixels} label={item.name} /><span>{item.name}</span></button>)}<button type="button" className={styles.clearSignatures} aria-label="Clear saved signatures" title="Clear saved signatures" onClick={() => { try { localStorage.removeItem("portfolio-v7-signatures"); setSaved([]); onSelect?.(null); setStatus("Saved signatures cleared."); } catch { setStatus("Unable to clear local storage."); } }}><Trash2 size={16} /></button></div>}
  </section>;
}
