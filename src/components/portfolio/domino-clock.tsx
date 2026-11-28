"use client";

import { useEffect, useState } from "react";

const DIGIT_PATTERNS = [
  "000000000000000000",
  "000010000000000000",
  "000010000000010000",
  "100000001000010000",
  "100000001100000001",
  "100010001100000001",
  "100010001100010001",
  "101000101100010001",
  "101000101101000101",
  "101010101101000101",
  "101010101101010101",
  "101101101101010101",
  "101101101101101101",
];

export function DominoClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const current = now ?? new Date(2000, 0, 1, 0, 0, 0);
  const hour = current.getHours() % 12 || 12;
  const minute = current.getMinutes();
  const second = current.getSeconds();
  const digits = [hour, Math.floor(minute / 10), minute % 10, Math.floor(second / 10), second % 10];
  const meridiem = current.getHours() >= 12 ? "PM" : "AM";
  const accessibleTime = `${hour}:${minute.toString().padStart(2, "0")}:${second.toString().padStart(2, "0")} ${meridiem}`;

  return (
    <div className="portfolio-domino-clock" role="timer" aria-label={`Local time ${accessibleTime}`}>
      <span className="portfolio-domino-clock-label">LOCAL TIME</span>
      <div className="portfolio-domino-clock-display" aria-hidden="true">
        {digits.map((digit, digitIndex) => (
          <div className="portfolio-domino-clock-group" key={digitIndex}>
            <div className="portfolio-domino-tile">
              {[0, 1].map((partIndex) => (
                <div className="portfolio-domino-part" key={partIndex}>
                  {DIGIT_PATTERNS[digit].slice(partIndex * 9, partIndex * 9 + 9).split("").map((active, pipIndex) => (
                    <span data-active={active} key={pipIndex} />
                  ))}
                </div>
              ))}
            </div>
            {(digitIndex === 0 || digitIndex === 2) && <span className="portfolio-domino-colon">:</span>}
          </div>
        ))}
        <span className="portfolio-domino-ampm">{meridiem}</span>
      </div>
      <style>{`
        .portfolio-domino-clock {
          display: grid;
          justify-items: end;
          gap: 0.2rem;
        }

        .portfolio-domino-clock-label {
          color: rgba(29, 51, 47, 0.62);
          font-size: 0.55rem;
          font-weight: 800;
          letter-spacing: 0.13em;
        }

        .portfolio-domino-clock-display {
          display: flex;
          align-items: center;
          gap: 0.2rem;
        }

        .portfolio-domino-clock-group {
          display: flex;
          align-items: center;
          gap: 0.2rem;
        }

        .portfolio-domino-tile {
          position: relative;
          display: grid;
          grid-template-rows: 1fr 1fr;
          gap: 0.2rem;
          width: 1.45rem;
          height: 2.9rem;
          padding: 0.22rem;
          border-radius: 0.32rem;
          background: linear-gradient(145deg, #31534a, #19332e);
          box-shadow: inset 1px 1px 2px rgba(255,255,255,0.16), 0 2px 5px rgba(29,51,47,0.18);
        }

        .portfolio-domino-tile::after {
          position: absolute;
          top: 50%;
          right: 0.22rem;
          left: 0.22rem;
          height: 1px;
          background: rgba(239,244,233,0.3);
          content: "";
        }

        .portfolio-domino-part {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0.08rem;
        }

        .portfolio-domino-part span {
          aspect-ratio: 1;
          align-self: center;
          border-radius: 50%;
          background: rgba(239,244,233,0.12);
          box-shadow: inset 1px 1px 1px rgba(0,0,0,0.3);
          transition: background-color 180ms ease, box-shadow 180ms ease;
        }

        .portfolio-domino-part span[data-active="1"] {
          background: #e27e61;
          box-shadow: 0 0 5px rgba(226,126,97,0.58);
        }

        .portfolio-domino-colon {
          color: #1d332f;
          font-size: 0.9rem;
          font-weight: 800;
        }

        .portfolio-domino-ampm {
          align-self: center;
          margin-left: 0.1rem;
          color: rgba(29,51,47,0.7);
          font-size: 0.55rem;
          font-weight: 800;
        }

        @media (max-width: 480px) {
          .portfolio-domino-tile {
            width: 1.15rem;
            height: 2.35rem;
            padding: 0.17rem;
          }

          .portfolio-domino-clock-display,
          .portfolio-domino-clock-group {
            gap: 0.12rem;
          }
        }
      `}</style>
    </div>
  );
}