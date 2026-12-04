import { useEffect, useState } from "react";

import { GameContext } from "./GameContext";

import { territories as initialTerritories } from "../data/territories";

import { GAME_CONFIG } from "../config/game";

const STORAGE_KEY = "tacticalops:territories";

// =========================
// NORMALIZAR TERRITORIOS
// =========================

function normalizeTerritory(territory) {
  const isOwn = territory.isOwn === true;

  const adjacentAlliances = Array.isArray(territory.adjacentAlliances)
    ? territory.adjacentAlliances
        .filter((tag) => typeof tag === "string")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .filter(
          (tag, index, tags) =>
            tags.findIndex(
              (item) => item.toLowerCase() === tag.toLowerCase(),
            ) === index,
        )
    : [];

  return {
    id: territory.id,
    type: territory.type,
    level: territory.level,
    server: territory.server,
    x: territory.x,
    y: territory.y,

    isOwn,

    allianceTag: isOwn
      ? GAME_CONFIG.homeAlliance
      : (territory.allianceTag ?? ""),

    protectionEndsAt: territory.protectionEndsAt ?? null,

    adjacentAlliances,
  };
}

// =========================
// CARGAR DATOS
// =========================

function loadTerritories() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored) {
      const parsed = JSON.parse(stored);

      if (Array.isArray(parsed)) {
        return parsed.map(normalizeTerritory);
      }
    }
  } catch (error) {
    console.error("Error al cargar los territorios:", error);
  }

  return initialTerritories.map(normalizeTerritory);
}

// =========================
// PROVIDER
// =========================

export default function GameProvider({ children }) {
  const [territories, setTerritories] = useState(loadTerritories);

  // =========================
  // PERSISTENCIA
  // =========================

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(territories));
  }, [territories]);

  // =========================
  // AÑADIR TERRITORIO
  // =========================

  function addTerritory(data) {
    const newTerritory = normalizeTerritory({
      ...data,
      id: crypto.randomUUID(),
    });

    setTerritories((previous) => [...previous, newTerritory]);
  }

  // =========================
  // ACTUALIZAR TERRITORIO
  // =========================

  function updateTerritory(id, data) {
    setTerritories((previous) =>
      previous.map((territory) =>
        territory.id === id
          ? normalizeTerritory({
              ...territory,
              ...data,
              id,
            })
          : territory,
      ),
    );
  }

  // =========================
  // ELIMINAR TERRITORIO
  // =========================

  function deleteTerritory(id) {
    setTerritories((previous) =>
      previous.filter((territory) => territory.id !== id),
    );
  }

  return (
    <GameContext.Provider
      value={{
        territories,
        addTerritory,
        updateTerritory,
        deleteTerritory,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
