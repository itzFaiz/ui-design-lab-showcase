"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, Shuffle } from "lucide-react";

const LEVELS = [
  { id: "easy", label: "Easy", columns: 4, rows: 4 },
  { id: "medium", label: "Medium", columns: 10, rows: 5 },
  { id: "hard", label: "Hard", columns: 10, rows: 10 },
];

const PUZZLE_IMAGES = [
  { id: "alex", title: "Alex", src: "/alex-morgan-profile.svg" },
  { id: "coast", title: "Coast", src: "/puzzle-assets/coast.svg" },
  { id: "garden", title: "Garden", src: "/puzzle-assets/botanical.svg" },
  { id: "orbit", title: "Orbit", src: "/puzzle-assets/orbit.svg" },
  { id: "city", title: "City", src: "/puzzle-assets/city.svg" },
];

function createPieces(columns, rows) {
  const pieces = [];

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const id = row * columns + column;
      const previousRow = pieces[id - columns];
      const previousColumn = pieces[id - 1];

      pieces.push({
        id,
        row,
        column,
        edges: {
          top: row === 0 ? 0 : -previousRow.edges.bottom,
          right: column === columns - 1 ? 0 : (row + column) % 2 === 0 ? 1 : -1,
          bottom: row === rows - 1 ? 0 : (row * 3 + column) % 2 === 0 ? 1 : -1,
          left: column === 0 ? 0 : -previousColumn.edges.right,
        },
      });
    }
  }

  return pieces;
}

function getInitialOrder(count) {
  return Array.from({ length: count }, (_, index) => index)
    .sort((a, b) => ((a * 13) % count) - ((b * 13) % count));
}

function shufflePieceIds(count) {
  const ids = Array.from({ length: count }, (_, index) => index);

  for (let index = ids.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [ids[index], ids[randomIndex]] = [ids[randomIndex], ids[index]];
  }

  return ids;
}

function edgeSegment(edge, side) {
  if (!edge) {
    if (side === "top") return "L 100 0";
    if (side === "right") return "L 100 100";
    if (side === "bottom") return "L 0 100";
    return "L 0 0";
  }

  if (side === "top") {
    const peak = -edge * 17;
    return `L 32 0 C 38 0 38 ${peak} 50 ${peak} C 62 ${peak} 62 0 68 0 L 100 0`;
  }

  if (side === "right") {
    const peak = 100 + edge * 17;
    return `L 100 32 C 100 38 ${peak} 38 ${peak} 50 C ${peak} 62 100 62 100 68 L 100 100`;
  }

  if (side === "bottom") {
    const peak = 100 + edge * 17;
    return `L 68 100 C 62 100 62 ${peak} 50 ${peak} C 38 ${peak} 38 100 32 100 L 0 100`;
  }

  const peak = -edge * 17;
  return `L 0 68 C 0 62 ${peak} 62 ${peak} 50 C ${peak} 38 0 38 0 32 L 0 0`;
}

function getPiecePath(edges) {
  return [
    "M 0 0",
    edgeSegment(edges.top, "top"),
    edgeSegment(edges.right, "right"),
    edgeSegment(edges.bottom, "bottom"),
    edgeSegment(edges.left, "left"),
    "Z",
  ].join(" ");
}

function PuzzlePiece({ piece, columns, rows, image, isPlaced, isSelected, boardRef, onSelect, onDrop, onHoverSlot }) {
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);
  const clipId = `puzzle-${columns}-${rows}-${image.id}-${piece.id}`;
  const path = getPiecePath(piece.edges);

  const getSlotAtPoint = (clientX, clientY) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect || clientX < rect.left || clientX >= rect.right || clientY < rect.top || clientY >= rect.bottom) return null;
    const column = Math.floor(((clientX - rect.left) / rect.width) * columns);
    const row = Math.floor(((clientY - rect.top) / rect.height) * rows);
    return row * columns + column;
  };

  return (
    <button
      type="button"
      className={`jigsaw-piece${isPlaced ? " is-placed" : ""}${isSelected ? " is-selected" : ""}`}
      aria-label={`Piece ${piece.id + 1} of ${columns * rows}${isPlaced ? ", placed" : isSelected ? ", selected" : ", select or drag"}`}
      aria-pressed={isSelected}
      disabled={isPlaced}
      onClick={(event) => {
        event.stopPropagation();
        if (suppressClickRef.current) {
          suppressClickRef.current = false;
          return;
        }
        onSelect(piece.id);
      }}
      onPointerDown={(event) => {
        if (isPlaced) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = { startX: event.clientX, startY: event.clientY, moved: false };
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current;
        if (!drag) return;

        const deltaX = event.clientX - drag.startX;
        const deltaY = event.clientY - drag.startY;
        if (Math.hypot(deltaX, deltaY) > 4) drag.moved = true;
        if (!drag.moved) return;

        event.currentTarget.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(1.05)`;
        event.currentTarget.style.zIndex = "20";
        onHoverSlot(getSlotAtPoint(event.clientX, event.clientY));
      }}
      onPointerUp={(event) => {
        const drag = dragRef.current;
        if (!drag) return;

        if (drag.moved) {
          suppressClickRef.current = true;
          onDrop(piece.id, event.clientX, event.clientY);
          window.setTimeout(() => {
            suppressClickRef.current = false;
          }, 0);
        }

        dragRef.current = null;
        event.currentTarget.style.transform = "";
        event.currentTarget.style.zIndex = "";
        onHoverSlot(null);
      }}
      onPointerCancel={(event) => {
        dragRef.current = null;
        event.currentTarget.style.transform = "";
        event.currentTarget.style.zIndex = "";
        onHoverSlot(null);
      }}
    >
      <svg className="jigsaw-piece-art" viewBox="-18 -18 136 136" aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <path d={path} />
          </clipPath>
        </defs>
        <image
          href={image.src}
          x={-piece.column * 100}
          y={-piece.row * 100}
          width={columns * 100}
          height={rows * 100}
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${clipId})`}
        />
        <path className="jigsaw-piece-outline" d={path} />
      </svg>
    </button>
  );
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function JigsawGame({ embedded = false }) {
  const Root = embedded ? "div" : "main";
  const boardRef = useRef(null);
  const wrongTimeoutRef = useRef(null);
  const [level, setLevel] = useState(LEVELS[0]);
  const [pieces, setPieces] = useState(() => createPieces(LEVELS[0].columns, LEVELS[0].rows));
  const [trayOrder, setTrayOrder] = useState(() => getInitialOrder(16));
  const [placed, setPlaced] = useState(() => Array(16).fill(false));
  const [selectedPieceId, setSelectedPieceId] = useState(null);
  const [selectedImageId, setSelectedImageId] = useState(PUZZLE_IMAGES[0].id);
  const [trayPage, setTrayPage] = useState(0);
  const [hoveredSlot, setHoveredSlot] = useState(null);
  const [wrongSlot, setWrongSlot] = useState(null);
  const [moves, setMoves] = useState(0);
  const [startedAt, setStartedAt] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const pieceCount = pieces.length;
  const placedCount = placed.filter(Boolean).length;
  const isComplete = placedCount === pieceCount;
  const selectedImage = PUZZLE_IMAGES.find((image) => image.id === selectedImageId) ?? PUZZLE_IMAGES[0];
  const trayColumns = level.columns;
  const trayPageSize = pieceCount <= 50 ? pieceCount : 50;
  const remainingPieceIds = trayOrder.filter((pieceId) => !placed[pieceId]);
  const trayPageCount = Math.max(1, Math.ceil(remainingPieceIds.length / trayPageSize));
  const visiblePieceIds = remainingPieceIds.slice(trayPage * trayPageSize, (trayPage + 1) * trayPageSize);

  useEffect(() => {
    if (!startedAt || isComplete) return undefined;
    const timer = window.setInterval(() => setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, [startedAt, isComplete]);

  useEffect(() => () => window.clearTimeout(wrongTimeoutRef.current), []);

  const resetRound = (nextPieces, shuffle = false) => {
    setPieces(nextPieces);
    setPlaced(Array(nextPieces.length).fill(false));
    setTrayOrder(shuffle ? shufflePieceIds(nextPieces.length) : getInitialOrder(nextPieces.length));
    setSelectedPieceId(null);
    setTrayPage(0);
    setHoveredSlot(null);
    setWrongSlot(null);
    setMoves(0);
    setElapsedSeconds(0);
    setStartedAt(null);
  };

  const resetPuzzle = (shuffle = false) => {
    resetRound(pieces, shuffle);
  };

  const changeLevel = (nextLevel) => {
    if (nextLevel.id === level.id) return;
    setLevel(nextLevel);
    resetRound(createPieces(nextLevel.columns, nextLevel.rows), true);
  };

  const changeImage = (imageId) => {
    if (imageId === selectedImageId) return;
    setSelectedImageId(imageId);
    resetPuzzle(true);
  };

  const placePiece = (pieceId, slotIndex) => {
    if (placed[pieceId] || placed[slotIndex]) return;
    setStartedAt((value) => value ?? Date.now());
    setMoves((value) => value + 1);

    if (pieceId !== slotIndex) {
      setWrongSlot(slotIndex);
      window.clearTimeout(wrongTimeoutRef.current);
      wrongTimeoutRef.current = window.setTimeout(() => setWrongSlot(null), 300);
      return;
    }

    setPlaced((current) => current.map((value, index) => index === pieceId ? true : value));
    const nextPageCount = Math.max(1, Math.ceil((remainingPieceIds.length - 1) / trayPageSize));
    setTrayPage((currentPage) => Math.min(currentPage, nextPageCount - 1));
    setSelectedPieceId(null);
  };

  const dropPiece = (pieceId, clientX, clientY) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect || clientX < rect.left || clientX >= rect.right || clientY < rect.top || clientY >= rect.bottom) return;
    const column = Math.floor(((clientX - rect.left) / rect.width) * level.columns);
    const row = Math.floor(((clientY - rect.top) / rect.height) * level.rows);
    placePiece(pieceId, row * level.columns + column);
  };

  const selectPiece = (pieceId) => {
    setStartedAt((value) => value ?? Date.now());
    setSelectedPieceId((current) => current === pieceId ? null : pieceId);
  };

  return (
    <Root className={`jigsaw-page${embedded ? " jigsaw-embedded" : ""}`}>
      <div className="jigsaw-shell">
        <header className="jigsaw-header">
          <div>
            <p className="jigsaw-eyebrow">PORTFOLIO PLAYGROUND · 01</p>
            {embedded ? <h2 className="jigsaw-title">Piece by Piece</h2> : <h1>Piece by Piece</h1>}
            <p className="jigsaw-subtitle">Rebuild the selected image one piece at a time.</p>
          </div>

          <div className="jigsaw-controls">
            <div className="jigsaw-stat"><span>PLACED</span><strong>{placedCount.toString().padStart(2, "0")} / {pieceCount}</strong></div>
            <div className="jigsaw-stat"><span>MOVES</span><strong>{moves.toString().padStart(2, "0")}</strong></div>
            <div className="jigsaw-stat"><span>TIME</span><strong>{formatTime(elapsedSeconds)}</strong></div>
            <button className="jigsaw-icon-button" type="button" aria-label="Shuffle pieces" title="Shuffle pieces" onClick={() => resetPuzzle(true)}><Shuffle aria-hidden="true" /></button>
            <button className="jigsaw-icon-button" type="button" aria-label="Restart puzzle" title="Restart puzzle" onClick={() => resetPuzzle(false)}><RotateCcw aria-hidden="true" /></button>
          </div>
        </header>

        <section className="jigsaw-setup" aria-label="Puzzle setup">
          <div className="jigsaw-image-picker" role="group" aria-label="Choose puzzle image">
            {PUZZLE_IMAGES.map((image) => (
              <button
                className={`jigsaw-image-option${selectedImageId === image.id ? " is-active" : ""}`}
                key={image.id}
                type="button"
                aria-pressed={selectedImageId === image.id}
                onClick={() => changeImage(image.id)}
              >
                <Image src={image.src} alt="" width={52} height={52} />
                <span>{image.title}</span>
              </button>
            ))}
          </div>

          <div className="jigsaw-level-picker" role="group" aria-label="Difficulty level">
            {LEVELS.map((levelOption) => (
              <button
                className={`jigsaw-level-button${level.id === levelOption.id ? " is-active" : ""}`}
                key={levelOption.id}
                type="button"
                aria-pressed={level.id === levelOption.id}
                onClick={() => changeLevel(levelOption)}
              >
                <span>{levelOption.label}</span>
                <small>{levelOption.columns}×{levelOption.rows} · {levelOption.columns * levelOption.rows}</small>
              </button>
            ))}
          </div>
        </section>

        <section className="jigsaw-workspace" aria-label="Jigsaw puzzle">
          <div className="jigsaw-board-column">
            <div className="jigsaw-section-heading">
              <h2>Board</h2>
              <span>{level.columns} × {level.rows} · {pieceCount} pieces</span>
            </div>
            <div
              className={`jigsaw-board${pieceCount >= 100 ? " is-hard" : ""}`}
              ref={boardRef}
              role="grid"
              aria-label={`${level.rows} by ${level.columns} puzzle board`}
              style={{
                gridTemplateColumns: `repeat(${level.columns}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${level.rows}, minmax(0, 1fr))`,
                aspectRatio: `${level.columns} / ${level.rows}`,
              }}
            >
              {pieces.map((piece) => (
                <div
                  className={`jigsaw-slot${hoveredSlot === piece.id ? " is-hovered" : ""}${wrongSlot === piece.id ? " is-wrong" : ""}${placed[piece.id] ? " is-filled" : ""}`}
                  key={piece.id}
                  role="gridcell"
                  aria-label={`Row ${piece.row + 1}, column ${piece.column + 1}${placed[piece.id] ? ", filled" : ""}`}
                  tabIndex={selectedPieceId === null || placed[piece.id] ? -1 : 0}
                  onClick={() => selectedPieceId !== null && placePiece(selectedPieceId, piece.id)}
                  onKeyDown={(event) => {
                    if (selectedPieceId !== null && (event.key === "Enter" || event.key === " ")) {
                      event.preventDefault();
                      placePiece(selectedPieceId, piece.id);
                    }
                  }}
                >
                  {placed[piece.id] && (
                    <PuzzlePiece piece={piece} columns={level.columns} rows={level.rows} image={selectedImage} isPlaced boardRef={boardRef} onSelect={() => {}} onDrop={() => {}} onHoverSlot={() => {}} />
                  )}
                </div>
              ))}
              {isComplete && (
                <div className="jigsaw-complete" role="status">
                  <span>PUZZLE COMPLETE</span>
                  <strong>{formatTime(elapsedSeconds)} · {moves} moves</strong>
                  <button type="button" onClick={() => resetPuzzle(true)}>Play again</button>
                </div>
              )}
            </div>
          </div>

          <aside className="jigsaw-tray-column">
            <div className="jigsaw-section-heading">
              <h2>Pieces</h2>
              <span>{pieceCount - placedCount} remaining</span>
            </div>
            <div className="jigsaw-tray-window">
              <div
                className="jigsaw-tray"
                aria-label="Unplaced puzzle pieces"
                style={{
                  gridTemplateColumns: `repeat(${trayColumns}, minmax(0, 1fr))`,
                  gap: level.id === "easy" ? "clamp(1.5rem, 2.8vw, 2.5rem)" : "1rem",
                }}
              >
                {visiblePieceIds.map((pieceId) => (
                  <div className="jigsaw-tray-cell" key={pieceId}>
                    <PuzzlePiece
                      piece={pieces[pieceId]}
                      columns={level.columns}
                      rows={level.rows}
                      image={selectedImage}
                      boardRef={boardRef}
                      isSelected={selectedPieceId === pieceId}
                      onSelect={selectPiece}
                      onDrop={dropPiece}
                      onHoverSlot={setHoveredSlot}
                    />
                  </div>
                ))}
              </div>
            </div>
            {trayPageCount > 1 && (
              <div className="jigsaw-tray-pagination">
                <button type="button" aria-label="Previous pieces" disabled={trayPage === 0} onClick={() => setTrayPage((page) => Math.max(0, page - 1))}>
                  <ChevronLeft aria-hidden="true" />
                </button>
                <span>{trayPage + 1} / {trayPageCount}</span>
                <button type="button" aria-label="Next pieces" disabled={trayPage >= trayPageCount - 1} onClick={() => setTrayPage((page) => Math.min(trayPageCount - 1, page + 1))}>
                  <ChevronRight aria-hidden="true" />
                </button>
              </div>
            )}
            <div className="jigsaw-progress" aria-label={`${placedCount} of ${pieceCount} pieces placed`}>
              <div style={{ width: `${(placedCount / pieceCount) * 100}%` }} />
            </div>
            <p className="jigsaw-sample-note">FICTIONAL SAMPLE ARTWORK</p>
          </aside>
        </section>
      </div>

      <style>{`
        .jigsaw-page {
          min-height: 100dvh;
          padding: clamp(1.25rem, 4vw, 3rem) clamp(1rem, 4vw, 4rem) 6rem;
          background: #e9f0eb;
          color: #1d332f;
          font-family: var(--font-geist-sans), sans-serif;
        }

        .jigsaw-shell { width: min(100%, 76rem); margin: 0 auto; }
        .jigsaw-header { display: flex; align-items: flex-end; justify-content: space-between; gap: 2rem; padding-bottom: 1.5rem; border-bottom: 1px solid rgba(29, 51, 47, 0.2); }
        .jigsaw-eyebrow, .jigsaw-stat span, .jigsaw-section-heading span, .jigsaw-sample-note { margin: 0; color: rgba(29, 51, 47, 0.62); font-size: 0.68rem; font-weight: 800; letter-spacing: 0.12em; }
        .jigsaw-header h1 { margin: 0.55rem 0 0; font-size: clamp(2rem, 4vw, 3.5rem); line-height: 1; font-weight: 850; }
        .jigsaw-subtitle { margin: 0.6rem 0 0; color: rgba(29, 51, 47, 0.72); font-size: 0.95rem; }
        .jigsaw-controls { display: flex; align-items: center; gap: clamp(0.6rem, 1.4vw, 1.25rem); }
        .jigsaw-stat { display: grid; gap: 0.25rem; min-width: 3.3rem; }
        .jigsaw-stat strong { font-size: 0.95rem; font-variant-numeric: tabular-nums; }
        .jigsaw-icon-button { display: grid; width: 2.65rem; height: 2.65rem; place-items: center; border: 1px solid rgba(29, 51, 47, 0.25); border-radius: 50%; background: rgba(255, 255, 255, 0.58); color: #1d332f; cursor: pointer; transition: background 160ms ease, transform 160ms ease; }
        .jigsaw-icon-button:hover { transform: translateY(-2px); background: #fff; }
        .jigsaw-icon-button svg { width: 1rem; height: 1rem; }

        .jigsaw-setup { display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; padding: 1.25rem 0; border-bottom: 1px solid rgba(29, 51, 47, 0.12); }
        .jigsaw-image-picker { display: flex; min-width: 0; gap: 0.5rem; overflow-x: auto; padding: 0.15rem; }
        .jigsaw-image-option { display: flex; flex: 0 0 auto; align-items: center; gap: 0.45rem; min-height: 3.25rem; padding: 0.35rem 0.65rem 0.35rem 0.35rem; border: 1px solid transparent; border-radius: 0.65rem; background: transparent; color: inherit; font: inherit; font-size: 0.75rem; font-weight: 650; cursor: pointer; }
        .jigsaw-image-option img { width: 2.35rem; height: 2.35rem; border-radius: 0.4rem; object-fit: cover; }
        .jigsaw-image-option.is-active { border-color: rgba(29, 51, 47, 0.42); background: rgba(255, 255, 255, 0.75); }
        .jigsaw-level-picker { display: flex; flex: 0 0 auto; padding: 0.25rem; border: 1px solid rgba(29, 51, 47, 0.18); border-radius: 0.75rem; background: rgba(255, 255, 255, 0.45); }
        .jigsaw-level-button { display: grid; gap: 0.15rem; min-width: 4.6rem; padding: 0.45rem 0.6rem; border: 0; border-radius: 0.55rem; background: transparent; color: rgba(29, 51, 47, 0.72); font: inherit; font-size: 0.75rem; font-weight: 700; cursor: pointer; }
        .jigsaw-level-button small { font-size: 0.62rem; font-weight: 600; }
        .jigsaw-level-button.is-active { background: #1d332f; color: #fff; }

        .jigsaw-workspace { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(18rem, 0.9fr); align-items: center; gap: clamp(2rem, 5vw, 4.5rem); padding-top: clamp(1.5rem, 4vh, 3rem); }
        .jigsaw-board-column, .jigsaw-tray-column { min-width: 0; }
        .jigsaw-section-heading { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 0.85rem; }
        .jigsaw-section-heading h2 { margin: 0; font-size: 0.9rem; font-weight: 800; }
        .jigsaw-board { position: relative; isolation: isolate; display: grid; width: min(100%, 67vh, 39rem); aspect-ratio: 1; margin: 0 auto; border: 1px solid rgba(29, 51, 47, 0.4); background: #f5f3eb; box-shadow: 0 20px 44px rgba(34, 67, 59, 0.14); }
        .jigsaw-slot { position: relative; min-width: 0; min-height: 0; border: 1px solid rgba(29, 51, 47, 0.18); background: rgba(255, 255, 255, 0.36); transition: background 140ms ease, border-color 140ms ease; }
        .jigsaw-board.is-hard .jigsaw-slot { border-width: 0.5px; }
        .jigsaw-slot.is-hovered { background: rgba(236, 126, 95, 0.15); border-color: #e27e61; }
        .jigsaw-slot.is-wrong { background: rgba(211, 88, 77, 0.18); }
        .jigsaw-piece { position: absolute; z-index: 2; inset: 0; display: block; width: 100%; height: 100%; padding: 0; overflow: visible; border: 0; background: transparent; cursor: grab; touch-action: none; transition: transform 150ms ease, filter 150ms ease; }
        .jigsaw-piece:active { cursor: grabbing; }
        .jigsaw-piece:focus-visible { z-index: 5; outline: 2px solid #e27e61; outline-offset: 2px; }
        .jigsaw-piece.is-selected { z-index: 4; filter: drop-shadow(0 0 7px rgba(226, 126, 97, 0.8)); }
        .jigsaw-piece-art { position: absolute; top: -18%; left: -18%; width: 136%; height: 136%; overflow: visible; pointer-events: none; }
        .jigsaw-piece-outline { fill: none; stroke: rgba(255, 255, 255, 0.95); stroke-width: 1.5; vector-effect: non-scaling-stroke; }
        .jigsaw-board .jigsaw-piece { z-index: 3; }

        .jigsaw-tray-window { max-height: min(56vh, 40rem); overflow: auto; padding: 1rem 0.6rem; scrollbar-gutter: stable; }
        .jigsaw-tray { display: grid; align-items: center; }
        .jigsaw-tray-cell { position: relative; z-index: 0; min-width: 0; aspect-ratio: 1; }
        .jigsaw-tray-cell:has(.is-selected) { z-index: 4; }
        .jigsaw-tray-pagination { display: flex; align-items: center; justify-content: center; gap: 0.8rem; margin-top: 0.5rem; }
        .jigsaw-tray-pagination button { display: grid; width: 2rem; height: 2rem; place-items: center; border: 1px solid rgba(29, 51, 47, 0.25); border-radius: 50%; background: rgba(255, 255, 255, 0.6); color: inherit; cursor: pointer; }
        .jigsaw-tray-pagination button:disabled { opacity: 0.35; cursor: default; }
        .jigsaw-tray-pagination svg { width: 1rem; height: 1rem; }
        .jigsaw-progress { height: 0.35rem; overflow: hidden; margin-top: 1rem; border-radius: 999px; background: rgba(29, 51, 47, 0.1); }
        .jigsaw-progress > div { height: 100%; border-radius: inherit; background: #e27e61; transition: width 220ms ease; }
        .jigsaw-sample-note { margin: 0.75rem 0 0; font-size: 0.6rem; }

        .jigsaw-complete { position: absolute; z-index: 8; inset: 15%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.65rem; border: 1px solid rgba(255, 255, 255, 0.85); background: rgba(233, 240, 235, 0.92); color: #1d332f; text-align: center; box-shadow: 0 16px 44px rgba(29, 51, 47, 0.18); }
        .jigsaw-complete span { color: #c36f59; font-size: 0.68rem; font-weight: 800; letter-spacing: 0.14em; }
        .jigsaw-complete strong { font-size: clamp(1.25rem, 3vw, 2rem); }
        .jigsaw-complete button { margin-top: 0.5rem; padding: 0.65rem 1rem; border: 0; border-radius: 999px; background: #1d332f; color: #fff; font: inherit; font-size: 0.85rem; cursor: pointer; }

        .jigsaw-embedded { min-height: 0; padding: 1rem; background: transparent; }
        .jigsaw-embedded .jigsaw-title { margin: 0.55rem 0 0; font-size: 1.75rem; line-height: 1; font-weight: 850; }
        .jigsaw-embedded .jigsaw-header { gap: 1rem; }
        .jigsaw-embedded .jigsaw-workspace { gap: 2rem; padding-top: 1.25rem; }
        .jigsaw-embedded .jigsaw-board { width: min(100%, 47dvh); }
        .jigsaw-embedded .jigsaw-tray-window { max-height: 43dvh; }

        @media (max-width: 900px) {
          .jigsaw-header { align-items: flex-start; flex-direction: column; gap: 1.25rem; }
          .jigsaw-controls { width: 100%; justify-content: space-between; }
          .jigsaw-setup { align-items: flex-start; flex-direction: column; }
          .jigsaw-image-picker { width: 100%; }
          .jigsaw-workspace { grid-template-columns: 1fr; gap: 2rem; padding-bottom: 2rem; }
          .jigsaw-board { width: min(100%, 78vw, 58vh); }
          .jigsaw-tray-column { width: min(100%, 32rem); margin: 0 auto; }
        }

        @media (max-width: 480px) {
          .jigsaw-stat { min-width: 2.8rem; }
          .jigsaw-stat strong { font-size: 0.8rem; }
          .jigsaw-level-button { min-width: 4.2rem; padding-inline: 0.35rem; }
        }
      `}</style>
    </Root>
  );
}
