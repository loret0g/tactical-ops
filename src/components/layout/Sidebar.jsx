import { NavLink } from "react-router-dom";
import { Radar, Shield } from "lucide-react";

import { navigation } from "../../data/navigation";
import { GAME_CONFIG } from "../../config/game";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Radar size={32} />

        <div>
          <span className="brand-name">TacticalOps</span>
          <span className="brand-subtitle">Operations Center</span>
        </div>
      </div>

      <span className="nav-heading">OPERACIONES</span>

      <nav className="sidebar-nav" aria-label="Navegación principal">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="alliance-info">
          <div className="alliance-icon">
            <Shield size={22} />
          </div>

          <div>
            <strong>{GAME_CONFIG.homeAlliance}</strong>
            <span>Warzone #{GAME_CONFIG.homeServer}</span>
          </div>
        </div>

        <div className="season-label">
          SEASON {String(GAME_CONFIG.season).padStart(2, "0")}
        </div>
      </div>
    </aside>
  );
}
