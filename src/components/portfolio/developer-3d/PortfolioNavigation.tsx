"use client";

export function PortfolioNavigation() {
  return (
    <>
      <header className="sequence-nav">
        <a href="#workstation-sequence" className="sequence-brand">
          <span>AM</span>
          ALEX / WEB + MOBILE
        </a>
        <nav aria-label="Portfolio intro sections">
          <a href="#workstation-sequence">Room</a>
          <a href="#desktop-handoff">Desktop</a>
          <a href="#desktop-handoff">Portfolio.app</a>
        </nav>
      </header>
      <div className="sequence-hero-copy">
        <h1>
          DESIGN.
          <br />
          BUILD. SHIP.
        </h1>
        <p>Scroll into the workstation</p>
      </div>
    </>
  );
}

