"use client";

import {
  BatteryMedium,
  Clock3,
  Code2,
  FileText,
  Folder,
  FlaskConical,
  Music2,
  Sparkles,
  Wifi,
} from "lucide-react";

const apps = [
  { name: "Portfolio.app", label: "Open gateway", icon: Sparkles, featured: true },
  { name: "Projects", label: "Selected builds", icon: Folder },
  { name: "Lab", label: "Interface studies", icon: FlaskConical },
  { name: "Code", label: "System notes", icon: Code2 },
  { name: "Notes", label: "Ideas + drafts", icon: FileText },
];

export function PortfolioDesktop() {
  return (
    <div className="portfolio-desktop-shell" id="desktop-handoff">
      <div className="desktop-topbar">
        <strong>AM Workstation</strong>
        <div>
          <Wifi className="size-4" />
          <BatteryMedium className="size-4" />
          <Clock3 className="size-4" />
          <span>10:24</span>
        </div>
      </div>

      <section className="desktop-welcome" aria-label="Developer desktop overview">
        <p>Active workspace</p>
        <h2>Portfolio Desktop</h2>
        <span>Warm interface systems, polished product flows, and cinematic frontend experiments.</span>
      </section>

      <div className="desktop-app-grid" aria-label="Desktop apps">
        {apps.map((app) => {
          const Icon = app.icon;
          return (
            <button
              key={app.name}
              type="button"
              className={app.featured ? "desktop-app desktop-app-featured" : "desktop-app"}
            >
              <span>
                <Icon className="size-7" />
              </span>
              <strong>{app.name}</strong>
              <small>{app.label}</small>
            </button>
          );
        })}
      </div>

      <aside className="desktop-music" aria-label="Music widget">
        <Music2 className="size-5" />
        <div>
          <strong>Focus Mix</strong>
          <span>soft keys / low light</span>
        </div>
      </aside>
    </div>
  );
}

