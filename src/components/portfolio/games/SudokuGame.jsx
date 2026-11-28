"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser, Lightbulb, Pause, Pencil, Play, RotateCcw, Shuffle, Undo2 } from "lucide-react";
import sudoku from "sudoku-umd";

import styles from "./SudokuGame.module.css";

const DEFAULT_PUZZLE = "5...8..49...5...3..673....115..........2.8..........187....415..3...2...49..5...3";
const DIGITS = Array.from({ length: 9 }, (_, index) => String(index + 1));

function createRound(puzzle) {
  if (!/^[1-9.]{81}$/.test(puzzle)) throw new Error("Sudoku puzzles must contain 81 digits or dots.");
  const solution = sudoku.solve(puzzle);
  if (!solution) throw new Error("Sudoku puzzle has no solution.");
  return { puzzle, solution };
}

function initialValues(puzzle) {
  return [...puzzle].map((value) => value === "." ? "" : value);
}

function emptyNotes() {
  return Array.from({ length: 81 }, () => []);
}

function IconButton({ label, icon: Icon, ...props }) {
  return <button type="button" className={styles.iconButton} aria-label={label} title={label} {...props}><Icon size={19} aria-hidden="true" /></button>;
}

export default function SudokuGame({ initialPuzzle = DEFAULT_PUZZLE, embedded = false, mistakeLimit = 5 }) {
  const [round, setRound] = useState(() => createRound(initialPuzzle));
  const [values, setValues] = useState(() => initialValues(initialPuzzle));
  const [notes, setNotes] = useState(emptyNotes);
  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState([]);
  const [mistakes, setMistakes] = useState(0);
  const [notesMode, setNotesMode] = useState(false);
  const [paused, setPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [difficulty, setDifficulty] = useState("easy");
  const inputsRef = useRef([]);
  const complete = values.join("") === round.solution;
  const lost = mistakes >= mistakeLimit;
  const locked = paused || complete || lost;
  const editable = selected !== null && round.puzzle[selected] === ".";
  const Root = embedded ? "div" : "section";

  useEffect(() => {
    if (locked) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [locked]);

  function startRound(puzzle) {
    setRound(createRound(puzzle));
    setValues(initialValues(puzzle));
    setNotes(emptyNotes());
    setSelected(null);
    setHistory([]);
    setMistakes(0);
    setNotesMode(false);
    setPaused(false);
    setSeconds(0);
  }

  function enterValue(value, index = selected, hint = false) {
    if (locked || index === null || round.puzzle[index] !== "." || !/^[1-9]?$/.test(value)) return;
    if (notesMode && value && !hint) {
      if (values[index]) return;
      setHistory((current) => [...current, { values, notes }]);
      setNotes((current) => current.map((entry, cell) => cell === index
        ? entry.includes(value) ? entry.filter((note) => note !== value) : [...entry, value].sort()
        : entry));
      return;
    }
    if (values[index] === value && (value || !notes[index].length)) return;
    setHistory((current) => [...current, { values, notes }]);
    setValues((current) => current.map((entry, cell) => cell === index ? value : entry));
    setNotes((current) => current.map((entry, cell) => cell === index ? [] : entry));
    if (value && value !== round.solution[index]) setMistakes((count) => count + 1);
  }

  function undo() {
    const previous = history.at(-1);
    if (!previous || locked) return;
    setValues(previous.values);
    setNotes(previous.notes);
    setHistory((current) => current.slice(0, -1));
  }

  function hint() {
    const index = editable && values[selected] !== round.solution[selected]
      ? selected
      : values.findIndex((value, cell) => round.puzzle[cell] === "." && value !== round.solution[cell]);
    if (index < 0 || locked) return;
    setSelected(index);
    enterValue(round.solution[index], index, true);
    inputsRef.current[index]?.focus();
  }

  function moveFocus(event, index) {
    const row = Math.floor(index / 9);
    const column = index % 9;
    const targets = {
      ArrowLeft: row * 9 + Math.max(0, column - 1),
      ArrowRight: row * 9 + Math.min(8, column + 1),
      ArrowUp: Math.max(0, row - 1) * 9 + column,
      ArrowDown: Math.min(8, row + 1) * 9 + column,
    };
    if (event.key in targets) {
      event.preventDefault();
      inputsRef.current[targets[event.key]]?.focus();
    } else if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      enterValue("", index);
    } else if (/^[1-9]$/.test(event.key)) {
      event.preventDefault();
      enterValue(event.key, index);
    }
  }

  return (
    <Root className={styles.game} aria-label="Sudoku game">
      <div className={styles.shell}>
        <header className={styles.header}>
          <h2>Sudoku</h2>
          <div className={styles.headerActions}>
            <IconButton label="Restart puzzle" icon={RotateCcw} onClick={() => startRound(round.puzzle)} />
            <IconButton label="New puzzle" icon={Shuffle} onClick={() => startRound(sudoku.generate(difficulty))} />
          </div>
        </header>
        <div className={styles.subHeader}>
          <select aria-label="Sudoku difficulty" value={difficulty} onChange={(event) => {
            setDifficulty(event.target.value);
            startRound(sudoku.generate(event.target.value));
          }}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <span className={styles.mistakes}>Mistakes <strong>{mistakes}/{mistakeLimit}</strong></span>
        </div>

        <div className={styles.boardFrame}>
          <div className={styles.board} role="group" aria-label="Sudoku board">
            {values.map((value, index) => {
              const row = Math.floor(index / 9);
              const column = index % 9;
              const given = round.puzzle[index] !== ".";
              const related = selected !== null && (Math.floor(selected / 9) === row || selected % 9 === column ||
                (Math.floor(selected / 27) === Math.floor(row / 3) && Math.floor((selected % 9) / 3) === Math.floor(column / 3)));
              const wrong = Boolean(value && value !== round.solution[index]);
              const same = selected !== null && value && values[selected] === value;
              return (
                <div key={index} className={styles.cell} data-related={related} data-selected={selected === index} data-same={Boolean(same)} data-right-edge={column === 2 || column === 5} data-bottom-edge={row === 2 || row === 5}>
                  <input
                    ref={(node) => { inputsRef.current[index] = node; }}
                    aria-label={`Row ${row + 1}, column ${column + 1}${given ? ", given" : ""}`}
                    aria-invalid={wrong}
                    className={given ? styles.given : undefined}
                    value={paused ? "" : value}
                    readOnly={given || locked}
                    disabled={paused}
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={1}
                    onFocus={() => setSelected(index)}
                    onKeyDown={(event) => moveFocus(event, index)}
                    onChange={(event) => enterValue(event.target.value, index)}
                  />
                  {!value && !paused && notes[index].length > 0 && (
                    <span className={styles.notes} aria-hidden="true">{DIGITS.map((digit) => <span key={digit}>{notes[index].includes(digit) ? digit : ""}</span>)}</span>
                  )}
                </div>
              );
            })}
          </div>
          {(paused || complete || lost) && (
            <div className={styles.overlay} role="status">
              <strong>{complete ? "Puzzle complete" : lost ? "Round over" : "Paused"}</strong>
              <span>{complete ? `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}` : lost ? `${mistakeLimit} mistakes` : null}</span>
              <button type="button" onClick={() => paused ? setPaused(false) : startRound(round.puzzle)}>{paused ? "Resume" : "Play again"}</button>
            </div>
          )}
        </div>

        <div className={styles.actions}>
          <IconButton label="Undo" icon={Undo2} disabled={!history.length || locked} onClick={undo} />
          <IconButton label="Notes" icon={Pencil} aria-pressed={notesMode} disabled={locked} onClick={() => setNotesMode((current) => !current)} />
          <IconButton label="Hint" icon={Lightbulb} disabled={locked} onClick={hint} />
          <div className={styles.time}>
            <span aria-label="Elapsed time">{Math.floor(seconds / 60).toString().padStart(2, "0")}:{(seconds % 60).toString().padStart(2, "0")}</span>
            <IconButton label={paused ? "Resume game" : "Pause game"} icon={paused ? Play : Pause} disabled={complete || lost} onClick={() => setPaused((current) => !current)} />
          </div>
        </div>
        <div className={styles.numbers} aria-label="Number pad">
          {DIGITS.map((digit) => <button key={digit} type="button" disabled={!editable || locked} onClick={() => enterValue(digit)}>{digit}</button>)}
          <button type="button" className={styles.erase} aria-label="Erase cell" title="Erase cell" disabled={!editable || locked} onClick={() => enterValue("")}><Eraser size={22} aria-hidden="true" /></button>
        </div>
      </div>
    </Root>
  );
}
