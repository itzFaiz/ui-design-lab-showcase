"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUpRight, Braces, Bug, Check, Code2, Copy, Download, FileText, FolderOpen, GitBranch, LoaderCircle, Mail, Moon, Play, RotateCcw, SlidersHorizontal, Sparkles, Sun, Terminal, Ticket } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DeskAvatar } from "./DeskAvatar";
import { DeskTerminal } from "./DeskTerminal";
import { AfterHoursControls } from "./AfterHoursControls";
import { PullCord } from "./PullCord";
import { BreakFix } from "./BreakFix";
import { PixelSignature, type Signature } from "./PixelSignature";
import { DeskLayout } from "./DeskLayout";
import { ReleaseCard } from "./ReleaseCard";
import { useVisitorJourney, VisitorJourney } from "./VisitorJourney";
import { PlayableCaseStudy } from "./PlayableCaseStudy";
import styles from "./DeveloperDesk.module.css";

type Theme = "paper" | "mint" | "night";
type Panel = "projects" | "about" | "brief" | "case" | "release" | "resume" | null;
type Release = { number: number; date: string; theme: string };
const projects = [
  { name: "Matcha, with a twist.", type: "INTERACTION / COMMERCE", image: "/portfolio-desk-matcha.png", href: "/product-card/v3", stack: "Next.js / Motion", description: "An orbiting flavor selector with a syrup color transition, touch gestures, and an animated cart." },
  { name: "Small details. Big difference.", type: "COMPONENT / DESIGN SYSTEM", image: "/portfolio-desk-commerce.png", href: "/product-card/v1", stack: "React / SVG / Motion", description: "An expressive product card that morphs its notched silhouette into a quantity control." },
];
const pipeline = ["Typecheck", "Tests", "Bundle", "Preview"];

export function DeveloperDesk() {
  const [theme, setTheme] = useState<Theme>("paper");
  const [panel, setPanel] = useState<Panel>(null);
  const [motionEnabled, setMotionEnabled] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [project, setProject] = useState(0);
  const [build, setBuild] = useState(-1);
  const [bugs, setBugs] = useState(0);
  const [copied, setCopied] = useState(false);
  const [terminalFocused, setTerminalFocused] = useState(false);
  const [projectHovered, setProjectHovered] = useState(false);
  const [projectFocused, setProjectFocused] = useState(false);
  const [idle, setIdle] = useState(false);
  const [celebration, setCelebration] = useState(0);
  const [caseStudy, setCaseStudy] = useState(0);
  const [afterHours, setAfterHours] = useState(false);
  const [robotMode, setRobotMode] = useState<"auto" | "sleep" | "awake">("auto");
  const [release, setRelease] = useState<Release | null>(null);
  const [signature, setSignature] = useState<Signature | null>(null);
  const [contactStatus, setContactStatus] = useState("");
  const { done, mark, reset, unlocked } = useVisitorJourney();
  const buildTheme = useRef("paper");
  const lightTheme = useRef<"paper" | "mint">("paper");
  const releaseNumber = useRef(0);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const running = build >= 0 && build < pipeline.length;
  const complete = build === pipeline.length;
  const mutedMotion = reduced || !motionEnabled;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let asleep = false;
    const wake = () => {
      clearTimeout(timer);
      if (asleep) { asleep = false; setIdle(false); }
      if (!document.hidden && !terminalFocused && !panel) timer = setTimeout(() => { asleep = true; setIdle(true); }, 12000);
    };
    // Typing, browsing, and returning to the tab all restart the idle clock.
    const events = ["pointermove", "pointerdown", "keydown", "scroll", "focusin"] as const;
    events.forEach(event => window.addEventListener(event, wake, { passive: true }));
    document.addEventListener("visibilitychange", wake);
    const reset = () => setIdle(false);
    reset();
    wake();
    return () => { clearTimeout(timer); events.forEach(event => window.removeEventListener(event, wake)); document.removeEventListener("visibilitychange", wake); };
  }, [terminalFocused, panel]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(preference.matches);
    update();
    preference.addEventListener("change", update);
    const restore = () => {
      try {
        const savedLight = localStorage.getItem("portfolio-v7-light-theme");
        if (savedLight === "paper" || savedLight === "mint") lightTheme.current = savedLight;
        const saved = localStorage.getItem("portfolio-v7-theme");
        if (saved === "paper" || saved === "mint" || saved === "night") { setTheme(saved); if (saved !== "night") lightTheme.current = saved; }
      } catch { /* Storage may be unavailable in private contexts. */ }
    };
    restore();
    return () => { preference.removeEventListener("change", update); if (copiedTimer.current) clearTimeout(copiedTimer.current); };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      setBuild(build + 1);
      if (build + 1 === pipeline.length) {
        setCelebration(value => value + 1);
        releaseNumber.current += 1;
        setRelease({ number: releaseNumber.current, date: new Date().toISOString(), theme: buildTheme.current });
        mark("build");
      }
    }, mutedMotion ? 150 : 650);
    return () => window.clearTimeout(timer);
  }, [build, running, mutedMotion, mark]);

  function changeTheme(value: Theme) {
    setTheme(value);
    if (value !== "night") lightTheme.current = value;
    try { localStorage.setItem("portfolio-v7-theme", value); localStorage.setItem("portfolio-v7-light-theme", lightTheme.current); } catch { /* Theme still works without persistent storage. */ }
  }
  function toggleLights() {
    if (theme === "night" || afterHours) { setAfterHours(false); changeTheme(lightTheme.current); }
    else changeTheme("night");
  }
  function startBuild() { if (!running) { buildTheme.current = afterHours ? "after hours" : theme; setBuild(0); setBugs(0); } }
  function openCaseStudy(index: number) { setCaseStudy(index); setPanel("case"); mark("project"); }
  function openSignature() { const canvas = document.querySelector<HTMLCanvasElement>("#pixel-signature canvas"); canvas?.scrollIntoView({ behavior: mutedMotion ? "instant" : "smooth", block: "center" }); canvas?.focus({ preventScroll: true }); }
  function downloadRelease() {
    if (!release) return;
    const content = `FAIZAN.DEV / SANDBOX RELEASE\nRelease: ${String(release.number).padStart(3, "0")}\nCreated: ${release.date}\nTheme: ${release.theme}\nChecks: Typecheck / Tests / Bundle / Preview\nStatus: Passed (interactive simulation, not a production deployment)\n`;
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
    const link = document.createElement("a"); link.href = url; link.download = "my-sandbox-release.txt"; link.click(); URL.revokeObjectURL(url);
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopied(false), 2200);
    } catch { setPanel("brief"); }
  }
  function downloadBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    if (submitter instanceof HTMLButtonElement && submitter.value === "email") {
      const body = `Name: ${data.get("name")}\nEmail: ${data.get("email")}\n\n${data.get("idea")}`;
      window.location.href = `mailto:hello@faizan.example?subject=${encodeURIComponent("Portfolio project inquiry")}&body=${encodeURIComponent(body)}`;
      setContactStatus("Email draft requested. Send it from your email app; nothing has been submitted here.");
      return;
    }
    const content = `# Project brief\n\nName: ${data.get("name")}\nEmail: ${data.get("email")}\n\n## The idea\n${data.get("idea")}\n`;
    const url = URL.createObjectURL(new Blob([content], { type: "text/markdown" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "project-brief.md"; anchor.click(); URL.revokeObjectURL(url);
    setContactStatus("Brief downloaded. It has not been sent.");
  }

  return <main className={styles.page} data-theme={theme} data-after-hours={afterHours} data-motion={!mutedMotion}>
    <PullCord dark={theme === "night" || afterHours} mutedMotion={mutedMotion} onToggle={toggleLights} />
    <div className={styles.workspace}>
      <header className={styles.header}>
        <Link href="/portfolio/v7" className={styles.wordmark} aria-label="Faizan's developer desk"><Braces size={25} strokeWidth={2.5} /><span>faizan<span className={styles.wordmarkDot}>.dev</span></span></Link>
        <div className={styles.topLinks}><span className={styles.availability}><span className={styles.statusDot} />{afterHours ? "after hours / low power" : "open to good ideas"}</span><AfterHoursControls active={afterHours} onChange={setAfterHours} /><button type="button" onClick={() => setPanel("resume")}><FileText size={15} />Resume</button><button type="button" onClick={() => setPanel("about")}>About me <ArrowUpRight size={15} /></button></div>
      </header>
      <div className={styles.introduction}>
        <div><p className={styles.eyebrow}><GitBranch size={13} /> main / personal-space</p><h1>A little code.<br />A lot of personality<span>.</span></h1></div>
        <div className={styles.introAside}><span className={styles.version}>PORTFOLIO_OS / V.07</span><p>Thoughtful interfaces.<br />Unexpected little moments.</p><a href="#selected-work" aria-label="Jump to selected work"><ArrowDown size={17} /></a></div>
      </div>

      <VisitorJourney done={done} onReset={reset} onAction={step => { if (step === "project") openCaseStudy(project); else if (step === "build") startBuild(); else if (step === "signature") openSignature(); else document.getElementById("layout-break-fix")?.scrollIntoView({ behavior: mutedMotion ? "instant" : "smooth", block: "center" }); }} />
      <DeskLayout stage={running ? build : complete ? "done" : "idle"}>
        <DeskAvatar unlocked={unlocked} powered={complete} celebration={celebration} mutedMotion={mutedMotion} activity={running ? "building" : robotMode === "sleep" ? "sleeping" : terminalFocused ? "focused" : panel === "projects" || panel === "case" || (!idle && (projectHovered || projectFocused)) ? "curious" : afterHours && robotMode !== "awake" ? "sleeping" : idle && !panel ? "tinkering" : "idle"} />

        <section id="selected-work" className={`${styles.panel} ${styles.projectsPanel}`} aria-label="Selected work"
          onPointerEnter={event => { if (event.pointerType !== "touch") setProjectHovered(true); }} onPointerLeave={() => setProjectHovered(false)}
          onFocusCapture={() => setProjectFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setProjectFocused(false); }}>
          <div className={styles.panelHeading}><span><FolderOpen size={15} />selected_work</span><button type="button" title="Open all projects" aria-label="Open all projects" onClick={() => setPanel("projects")}><ArrowUpRight size={18} /></button></div>
          <div className={styles.projectStage} role="tabpanel" id="desk-project-preview" aria-labelledby={`desk-project-tab-${project}`}>
            <AnimatePresence mode="wait" initial={false}><motion.div key={project} initial={{ opacity: 0, y: mutedMotion ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: mutedMotion ? 0 : -12 }} transition={{ duration: mutedMotion ? 0 : 0.2 }}>
              <Link href={projects[project].href} onClick={event => { event.preventDefault(); openCaseStudy(project); }} className={styles.projectPreview} aria-label={`Open ${projects[project].name}`}><Image src={projects[project].image} alt={project === 0 ? "Matcha selector with orbiting fruit tiles and a centered iced matcha cup" : "Shoe product cards with notched cart controls"} fill unoptimized loading="eager" sizes="(max-width: 700px) 90vw, 600px" /></Link>
              <div className={styles.projectCaption}><div><p>{projects[project].type}</p><h2>{projects[project].name}</h2></div><Link href={projects[project].href} aria-label={`Visit ${projects[project].name}`} title="Visit project"><ArrowUpRight size={21} /></Link></div>
            </motion.div></AnimatePresence>
          </div>
          <div className={styles.projectTabs} role="tablist" aria-label="Featured project">{projects.map((item, i) => <button type="button" key={item.href} id={`desk-project-tab-${i}`} role="tab" aria-controls="desk-project-preview" aria-selected={project === i} tabIndex={project === i ? 0 : -1} onClick={() => setProject(i)} onKeyDown={event => { if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); setProject(1 - i); (event.currentTarget.parentElement?.children[1 - i] as HTMLButtonElement)?.focus(); } }}><span />{String(i + 1).padStart(2, "0")}<span className={styles.tabName}>{i === 0 ? "Matcha studio" : "Commerce kit"}</span></button>)}</div>
        </section>

        <DeskTerminal onProjects={() => setPanel("projects")} onBuild={startBuild} onTheme={changeTheme} onFocusChange={setTerminalFocused} onOpenProject={openCaseStudy} onRobot={sleeping => setRobotMode(sleeping ? "sleep" : "awake")} onAfterHours={setAfterHours} onSignature={openSignature} />

        <section className={`${styles.panel} ${styles.appearancePanel}`} aria-label="Desk preferences">
          <div className={styles.panelHeading}><span><SlidersHorizontal size={14} />make it yours</span></div>
          <h2>Your desk.<br />Your energy.</h2>
          <div className={styles.themeButtons} aria-label="Desk theme">{(["paper", "mint", "night"] as const).map(item => <button key={item} type="button" className={styles[item]} title={`${item} theme`} aria-label={`${item} theme`} aria-pressed={theme === item} onClick={() => changeTheme(item)}>{item === "night" ? <Moon size={16} /> : item === "paper" ? <Sun size={16} /> : <Sparkles size={16} />}{theme === item && <span className={styles.themeCheck}><Check size={9} /></span>}</button>)}</div>
          <label className={styles.motionToggle}><span>Motion</span><input type="checkbox" checked={motionEnabled && !reduced} disabled={reduced} onChange={event => setMotionEnabled(event.target.checked)} /><span className={styles.switchTrack} aria-hidden="true" /></label>
        </section>

        <section className={`${styles.panel} ${styles.stackPanel}`} aria-label="Development stack">
          <div className={styles.panelHeading}><span><Code2 size={15} />the daily toolkit</span><span className={styles.mono}>DEPENDENCIES</span></div>
          <div className={styles.stackList}>{["React", "Next.js", "TypeScript", "CSS", "Motion", "Playwright"].map((item, i) => <span key={item}><span className={styles.stackSymbol}>{["Re", "N", "TS", "#", "M", "Pw"][i]}</span>{item}</span>)}</div>
          <p className={styles.stackFoot}>Always learning. Always iterating.</p>
        </section>

        <section className={`${styles.panel} ${styles.buildPanel}`} aria-label="Build playground">
          <div className={styles.panelHeading}><span><GitBranch size={14} />build playground</span><span className={styles.sandboxLabel}>SANDBOX</span></div>
          <div className={styles.buildStatus}><span className={styles.buildIcon}>{running ? <LoaderCircle className={styles.spinning} size={24} /> : complete ? <Check size={25} /> : <Terminal size={24} />}</span><div><h2>{complete ? "Looks like a ship." : running ? `${pipeline[build]}...` : "Ready when you are."}</h2><p>{complete ? "Preview ready / all checks passed" : running ? "Running local simulation" : "One small build. One happy robot."}</p></div></div>
          <div className={styles.pipeline} aria-label="Pipeline progress">{pipeline.map((item, i) => <span key={item} data-done={build > i} data-running={build === i}><i />{item}</span>)}</div>
          <button type="button" className={styles.buildButton} onClick={startBuild} disabled={running}>{complete ? <RotateCcw size={14} /> : <Play size={14} />}{running ? "Building" : complete ? "Run again" : "Run build"}<ArrowUpRight size={14} /></button>
          {release && <button type="button" className={styles.releaseButton} onClick={() => setPanel("release")}><Ticket size={13} />Release #{String(release.number).padStart(3, "0")}<ArrowUpRight size={13} /></button>}
          <span className="sr-only" role="status">{complete ? "Sandbox build complete" : running ? `Running ${pipeline[build]}` : "Build ready"}</span>
        </section>

        <section className={`${styles.panel} ${styles.debugPanel}`} aria-label="Debug playground">
          <div className={styles.panelHeading}><span><Bug size={14} />tiny debug break</span><button type="button" aria-label="Reset debug game" title="Reset debug game" onClick={() => setBugs(0)}><RotateCcw size={14} /></button></div>
          <div className={styles.debugField}><span className={styles.debugCount}>{bugs === 3 ? "0" : 3 - bugs}<small>{bugs === 3 ? "BUGS LEFT" : "LOOSE BUGS"}</small></span>
            {bugs < 3 ? <button type="button" className={styles.bugButton} style={{ left: `${[66, 23, 72][bugs]}%`, top: `${[18, 55, 60][bugs]}%` }} aria-label="Fix bug" title="Fix bug" onClick={() => { setBugs(value => value + 1); if (bugs === 2) setCelebration(value => value + 1); }}><Bug size={25} /></button> : <span className={styles.debugDone}><Check size={30} /></span>}
          </div>
          <p aria-live="polite">{bugs === 3 ? "Bug-free. For now." : "It's not a bug. Okay, it's a bug."}</p>
        </section>
      </DeskLayout>

      <div className={styles.playgroundHeading}><span className={styles.eyebrow}>SIDE QUESTS / NO DEADLINES</span><h2>A little room to play.</h2></div>
      <div className={styles.playgrounds}><BreakFix onSolved={() => { setCelebration(value => value + 1); mark("fix"); }} /><PixelSignature onRestore={setSignature} onSelect={item => { setSignature(item); if (item) mark("signature"); }} /></div>

      <footer className={styles.footer}><span><span className={styles.statusDot} />Built with care, not a template.</span><button type="button" onClick={() => setPanel("brief")}>Have something in mind? <ArrowUpRight size={16} /></button><button className={styles.copyButton} type="button" aria-label={copied ? "Portfolio link copied" : "Copy portfolio link"} title={copied ? "Copied" : "Copy portfolio link"} onClick={copyLink}>{copied ? <Check size={14} /> : <Copy size={14} />}</button></footer>
    </div>

    <Dialog open={panel !== null} onOpenChange={open => { if (!open) setPanel(null); }}><DialogContent className={styles.modal}>
      <DialogTitle>{panel === "projects" ? "A few things I've built." : panel === "about" ? "The human behind the code." : panel === "resume" ? "Resume" : panel === "case" ? projects[caseStudy].name : panel === "release" ? "One for the release notes." : "Good things start with an idea."}</DialogTitle>
      <DialogDescription>{panel === "projects" ? "Selected interactive experiments from the design lab." : panel === "about" || panel === "resume" ? "Faizan / Frontend developer" : panel === "case" ? projects[caseStudy].stack : panel === "release" ? "Your developer desk sandbox release." : "Let's talk about your next project."}</DialogDescription>
      {panel === "resume" && <div className={styles.aboutContent}><p>Faizan / Frontend Developer</p><p className={styles.resumeNotice}>Sample resume. The original will be added later.</p><div className={styles.resumeActions}><a className={styles.modalAction} href="/faizan-resume-sample.pdf" target="_blank" rel="noopener noreferrer"><FileText size={16} />View sample PDF</a><a className={styles.modalAction} href="/faizan-resume-sample.pdf" download="Faizan-Resume-Sample.pdf"><Download size={16} />Download sample PDF</a></div></div>}
      {panel === "case" && <PlayableCaseStudy key={caseStudy} index={caseStudy} />}
      {panel === "release" && release && <ReleaseCard release={release} signature={signature} onDownloadText={downloadRelease} />}
      {panel === "projects" && <div className={styles.modalProjects}>{projects.map((item, index) => <Link key={item.href} href={item.href} onClick={event => { event.preventDefault(); openCaseStudy(index); }}><Image src={item.image} alt={item.name} width={600} height={420} unoptimized /><h3>{item.name}<ArrowUpRight size={17} /></h3><p>{item.description}</p><small>{item.stack}</small></Link>)}</div>}
      {panel === "about" && <div className={styles.aboutContent}><span className={styles.aboutMark}><Braces size={40} /></span><p>I build for the web, with a focus on thoughtful interfaces, reusable components, and the details that make a product feel good to use.</p><p>This desk is a collection of experiments in code, motion, and a little personality.</p><button type="button" className={styles.modalAction} onClick={() => setPanel("projects")}>Explore my work <ArrowUpRight size={16} /></button></div>}
      {panel === "brief" && <><div className={styles.contactLinks}><a href="mailto:hello@faizan.example"><Mail size={16} />hello@faizan.example</a></div><form className={styles.briefForm} onSubmit={downloadBrief}><label>Your name<input name="name" maxLength={100} required autoComplete="name" /></label><label>Email<input name="email" type="email" maxLength={254} required autoComplete="email" /></label><label>The idea<textarea name="idea" rows={4} maxLength={1500} required /></label><button type="submit" value="email" className={styles.modalAction}><Mail size={16} />Open email draft</button><button type="submit" value="download" className={styles.modalAction}><Download size={16} />Download project brief</button><p className={styles.toolNote} role="status">{contactStatus || "Opens your email app. No message is sent from this page."}</p></form></>}
    </DialogContent></Dialog>
  </main>;
}
