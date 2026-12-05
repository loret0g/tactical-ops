import { Outlet } from "react-router-dom";

import { Radar, LoaderCircle, WifiOff, RefreshCw } from "lucide-react";

import Sidebar from "./Sidebar";
import MobileNav from "./MobileNav";

import useGame from "../../hooks/useGame";

import { GAME_CONFIG } from "../../config/game";

import "./Layout.css";

export default function Layout() {
  const { loading, error, retryConnection } = useGame();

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
          {loading ? (
            <div className="app-status" role="status">
              <div className="app-status-icon app-status-icon--loading">
                <LoaderCircle size={36} />
              </div>

              <h2>Cargando territorios...</h2>

              <p>Conectando con el centro de operaciones.</p>
            </div>
          ) : error ? (
            <div className="app-status" role="alert">
              <div className="app-status-icon app-status-icon--error">
                <WifiOff size={36} />
              </div>

              <h2>Error de conexión</h2>

              <p>
                No se han podido cargar los territorios. Comprueba tu conexión e
                inténtalo de nuevo.
              </p>

              <button
                type="button"
                className="app-status-retry"
                onClick={retryConnection}
              >
                <RefreshCw size={17} />
                Reintentar
              </button>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
