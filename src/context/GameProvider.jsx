import { useEffect, useRef, useState } from "react";

import { GameContext } from "./GameContext";
import { GAME_CONFIG } from "../config/game";

import { supabase } from "../services/supabase";

import {
  fetchTerritories,
  createTerritory,
  updateTerritory as updateDatabaseTerritory,
  deleteTerritory as deleteDatabaseTerritory,
} from "../services/territories";

export default function GameProvider({ children }) {
  const [territories, setTerritories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const refreshRef = useRef(null);

  function retryConnection() {
    setLoading(true);
    setError(null);
    setRetryCount((previous) => previous + 1);
  }

  /* =========================
     CARGA Y SINCRONIZACIÓN
  ========================= */

  useEffect(() => {
    let cancelled = false;
    let fetching = false;
    let refreshPending = false;
    let initialLoad = true;

    async function loadTerritories() {
      if (cancelled) return;

      // Evitar consultas simultáneas

      if (fetching) {
        refreshPending = true;
        return;
      }

      fetching = true;

      try {
        do {
          refreshPending = false;

          try {
            const data = await fetchTerritories();

            if (!cancelled && !refreshPending) {
              setTerritories(data);
              setError(null);
            }
          } catch (error) {
            console.error("Error al cargar los territorios:", error);

            if (!cancelled && initialLoad) {
              setError(
                error.message || "No se han podido cargar los territorios.",
              );
            }
          }
        } while (refreshPending && !cancelled);
      } finally {
        fetching = false;

        if (!cancelled) {
          initialLoad = false;
          setLoading(false);
        }
      }
    }

    refreshRef.current = loadTerritories;

    // Carga inicial

    loadTerritories();

    /* =========================
       SUPABASE REALTIME
    ========================= */

    const channel = supabase
      .channel(`territories-${crypto.randomUUID()}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "territories",
        },
        (payload) => {
          if (cancelled) return;

          console.log("Realtime: territorio modificado", payload.eventType);

          loadTerritories();
        },
      )
      .subscribe((status) => {
        if (cancelled) return;

        if (status === "SUBSCRIBED") {
          console.log("Realtime: conectado");

          // Recuperar posibles cambios durante la conexión
          // o después de una reconexión.

          loadTerritories();
        }

        if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          console.warn("Realtime:", status);
        }
      });

    /* =========================
       RECUPERAR CONEXIÓN
    ========================= */

    function handleOnline() {
      loadTerritories();
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        loadTerritories();
      }
    }

    window.addEventListener("online", handleOnline);

    document.addEventListener("visibilitychange", handleVisibilityChange);

    /* =========================
       LIMPIEZA
    ========================= */

    return () => {
      cancelled = true;
      refreshRef.current = null;

      supabase.removeChannel(channel);

      window.removeEventListener("online", handleOnline);

      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [retryCount]);

  /* =========================
     AÑADIR TERRITORIO
  ========================= */

  async function addTerritory(data) {
    const newTerritory = await createTerritory({
      ...data,
      id: crypto.randomUUID(),
      allianceTag:
        data.status === "own"
          ? GAME_CONFIG.homeAlliance
          : (data.allianceTag ?? ""),
    });

    setTerritories((previous) => [
      ...previous.filter((territory) => territory.id !== newTerritory.id),
      newTerritory,
    ]);

    refreshRef.current?.();

    return newTerritory;
  }

  /* =========================
     ACTUALIZAR TERRITORIO
  ========================= */

  async function updateTerritory(id, data) {
    const updatedTerritory = await updateDatabaseTerritory(id, data);

    setTerritories((previous) =>
      previous.map((territory) =>
        territory.id === id ? updatedTerritory : territory,
      ),
    );

    refreshRef.current?.();

    return updatedTerritory;
  }

  /* =========================
     ELIMINAR TERRITORIO
  ========================= */

  async function deleteTerritory(id) {
    await deleteDatabaseTerritory(id);

    setTerritories((previous) =>
      previous.filter((territory) => territory.id !== id),
    );

    refreshRef.current?.();
  }

  /* =========================
     CONTEXTO
  ========================= */

  return (
    <GameContext.Provider
      value={{
        territories,
        loading,
        error,
        retryConnection,
        addTerritory,
        updateTerritory,
        deleteTerritory,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
