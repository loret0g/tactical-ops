import { Outlet } from "react-router-dom";
import { Radar } from "lucide-react";

import Sidebar from "./Sidebar";
import MobileNav from "./MobileNav";

import { GAME_CONFIG } from "../../config/game";

import "./Layout.css";

export default function Layout() {
  return (
    <div className="app-layout">
      <Sidebar />

      <div className="app-content">
        <header className="mobile-header">
          <div className="mobile-brand">
            <Radar size={26} />
            <span>TacticalOps</span>
          </div>

          <span className="mobile-alliance">
            {GAME_CONFIG.homeAlliance} · #{GAME_CONFIG.homeServer}
          </span>
        </header>

        <main className="main-content">
          <Outlet />
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
