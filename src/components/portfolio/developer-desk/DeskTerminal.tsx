"use client";

import { CornerDownLeft, Terminal } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import styles from "./DeveloperDesk.module.css";

const commands = ["help", "about", "projects", "skills", "build", "open matcha", "open commerce", "robot sleep", "robot wake", "theme paper", "theme mint", "theme night", "afterhours on", "afterhours off", "signature", "clear"];

export function DeskTerminal({ onProjects, onBuild, onTheme, onFocusChange, onOpenProject, onRobot, onAfterHours, onSignature }: { onProjects: () => void; onBuild: () => void; onTheme: (theme: "paper" | "mint" | "night") => void; onFocusChange: (focused: boolean) => void; onOpenProject: (index: number) => void; onRobot: (sleeping: boolean) => void; onAfterHours: (active: boolean) => void; onSignature: () => void }) {
  const [command, setCommand] = useState("");
  const [lines, setLines] = useState(["$ npm run hello", "Hey, I'm Faizan. Welcome to my corner of the web."]);
  const [history, setHistory] = useState<string[]>([]);
  const historyIndex = useRef(0);
  const output = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [suggestion, setSuggestion] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const suggestions = command && !dismissed ? commands.filter(item => item.startsWith(command.toLowerCase()) && item !== command.toLowerCase()).slice(0, 4) : [];
  function complete(value: string) { setCommand(value); setSuggestion(0); input.current?.focus(); }
  useEffect(() => { if (output.current) output.current.scrollTop = output.current.scrollHeight; }, [lines]);
  function run(event: FormEvent) {
    event.preventDefault();
    const value = command.trim();
    if (!value) return;
    setCommand("");
    setSuggestion(0);
    setHistory(previous => [...previous, value]);
    historyIndex.current = history.length + 1;
    if (value.toLowerCase() === "clear") { setLines([]); return; }
    const [name, argument] = value.toLowerCase().split(/\s+/);
    let response: string;
    switch (name) {
      case "help": response = "about / projects / skills / build / open matcha|commerce / robot sleep|wake / theme paper|mint|night / afterhours on|off / signature / clear"; break;
      case "about": response = "Frontend developer. Curious by default. Obsessed with the little details."; break;
      case "skills": response = "React, Next.js, TypeScript, CSS, Motion, Playwright."; break;
      case "projects": onProjects(); response = "Opening selected work..."; break;
      case "build": onBuild(); response = "Starting sandbox pipeline..."; break;
      case "open":
        if (argument === "matcha" || argument === "commerce") { onOpenProject(argument === "matcha" ? 0 : 1); response = `Opening ${argument} case study...`; }
        else response = "Choose a project: matcha or commerce.";
        break;
      case "robot":
        if (argument === "sleep" || argument === "wake") { onRobot(argument === "sleep"); response = argument === "sleep" ? "Robot entering low-power mode." : "Robot is awake and curious."; }
        else response = "Choose: robot sleep or robot wake.";
        break;
      case "afterhours":
        if (argument === "on" || argument === "off") { onAfterHours(argument === "on"); response = `After hours ${argument}.`; }
        else response = "Choose: afterhours on or afterhours off.";
        break;
      case "signature": onSignature(); response = "Opening pixel signature board..."; break;
      case "theme":
        if (argument === "paper" || argument === "mint" || argument === "night") { onTheme(argument); response = `Theme switched to ${argument}.`; }
        else response = "Choose a theme: paper, mint, or night.";
        break;
      default: response = `Command not found: ${name}. Try help.`;
    }
    setLines(previous => [...previous, `$ ${value}`, response].slice(-30));
  }
  return <section className={`${styles.panel} ${styles.terminalPanel}`} aria-label="Interactive terminal" onFocusCapture={() => onFocusChange(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) onFocusChange(false); }}>
    <div className={styles.terminalHeading}><span><Terminal size={14} />faizan@desk: ~</span><div aria-hidden="true"><i /><i /><i /></div></div>
    <div ref={output} className={styles.terminalOutput} role="log" aria-live="polite">{lines.map((line, index) => <p key={index} data-command={line.startsWith("$")}>{line}</p>)}</div>
    {suggestions.length > 0 && <div id={listId} className={styles.commandSuggestions} role="listbox" aria-label="Command suggestions">{suggestions.map((item, i) => <button id={`${listId}-${i}`} type="button" key={item} role="option" aria-selected={suggestion === i} onMouseDown={event => event.preventDefault()} onClick={() => complete(item)}>{item}</button>)}</div>}
    <form className={styles.terminalForm} onSubmit={run}><span aria-hidden="true">~ $</span><input ref={input} role="combobox" aria-autocomplete="list" aria-expanded={suggestions.length > 0} aria-controls={suggestions.length ? listId : undefined} aria-activedescendant={suggestions.length ? `${listId}-${suggestion}` : undefined} aria-label="Terminal command" placeholder="help" value={command} autoComplete="off" autoCapitalize="off" spellCheck={false} onChange={event => { setCommand(event.target.value); setSuggestion(0); setDismissed(false); }} onKeyDown={event => {
      if (event.key === "Escape") { setDismissed(true); return; }
      if (event.key === "Tab" && suggestions.length) { event.preventDefault(); complete(suggestions[suggestion]); return; }
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        if (suggestions.length) { setSuggestion(value => (value + (event.key === "ArrowDown" ? 1 : suggestions.length - 1)) % suggestions.length); return; }
        historyIndex.current = Math.max(0, Math.min(history.length, historyIndex.current + (event.key === "ArrowUp" ? -1 : 1)));
        setCommand(history[historyIndex.current] || "");
      }
    }} /><button type="submit" title="Run command" aria-label="Run command"><CornerDownLeft size={16} /></button></form>
  </section>;
}
