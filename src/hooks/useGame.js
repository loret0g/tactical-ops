import { useContext } from "react";
import { GameContext } from "../context/GameContext";

export default function useGame() {
  const context = useContext(GameContext);

  if (!context) {
    throw new Error("useGame debe utilizarse dentro de GameProvider");
  }

  return context;
}
