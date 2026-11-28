"use client";

import { useState } from "react";
import { Download, Ticket } from "lucide-react";
import type { Signature } from "./PixelSignature";
import styles from "./DeveloperDesk.module.css";

export function ReleaseCard({ release, signature, onDownloadText }: { release: { number: number; date: string; theme: string }; signature: Signature | null; onDownloadText: () => void }) {
  const [name, setName] = useState("My little release");
  const [attach, setAttach] = useState(true);
  const [status, setStatus] = useState("");
  function download() {
    const canvas = document.createElement("canvas"); canvas.width = 1200; canvas.height = 720;
    const ctx = canvas.getContext("2d"); if (!ctx) { setStatus("Image export unavailable in this browser."); return; }
    ctx.fillStyle = "#f4f5f0"; ctx.fillRect(0, 0, 1200, 720);
    ctx.fillStyle = "#28382e"; ctx.font = "22px monospace"; ctx.fillText("FAIZAN.DEV / VISITOR RELEASE", 70, 85);
    ctx.font = "bold 44px sans-serif";
    const title = name.trim() || "Untitled release";
    let font = 44; while (ctx.measureText(title).width > 1060 && font > 18) { ctx.font = `bold ${--font}px sans-serif`; }
    ctx.fillText(title, 70, 170);
    ctx.font = "24px monospace";
    ["RELEASE #" + String(release.number).padStart(3, "0"), "Theme: " + release.theme, new Date(release.date).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST", "Typecheck / Tests / Bundle / Preview"].forEach((line, i) => ctx.fillText(line, 70, 255 + i * 55));
    if (attach && signature) {
      signature.pixels.forEach((color, i) => { if (color) { ctx.fillStyle = color; ctx.fillRect(920 + i % 16 * 12, 285 + Math.floor(i / 16) * 12, 12, 12); } });
      ctx.fillStyle = "#28382e"; ctx.font = "18px sans-serif"; ctx.fillText(signature.name, 900, 525, 230);
    }
    ctx.fillStyle = "#28382e"; ctx.font = "20px monospace"; ctx.fillText("Sandbox simulation / not a production deployment", 70, 630);
    const link = document.createElement("a"); link.download = "my-visitor-release.png"; link.href = canvas.toDataURL("image/png"); link.click(); setStatus("Release image downloaded.");
  }
  return <div className={styles.releaseTicket}>
    <div><Ticket size={24} /><strong>RELEASE #{String(release.number).padStart(3, "0")}</strong></div>
    <label className={styles.signatureName}>Release name<input value={name} maxLength={40} onChange={event => setName(event.target.value)} /></label>
    <dl><dt>Theme</dt><dd>{release.theme}</dd><dt>Created</dt><dd>{new Date(release.date).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</dd><dt>Status</dt><dd>Sandbox preview ready</dd></dl>
    {signature ? <label><input type="checkbox" checked={attach} onChange={event => setAttach(event.target.checked)} /> Attach {signature.name}&apos;s pixel signature</label> : <p className={styles.toolNote}>No pixel signature selected.</p>}
    <p className={styles.toolNote}>Interactive simulation / no production deployment</p>
    <button type="button" className={styles.modalAction} onClick={download}><Download size={15} />Download release image</button>
    <button type="button" className={styles.releaseButton} onClick={onDownloadText}><Download size={15} />Download release ticket</button>
    <p role="status" className={styles.toolNote}>{status}</p>
  </div>;
}
