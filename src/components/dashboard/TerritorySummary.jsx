import { Shield, Crosshair } from "lucide-react";

import SummaryCard from "./SummaryCard";
import { GAME_CONFIG } from "../../config/game";

export default function TerritorySummary({
  ownTerritories,
  trackedTerritories,
}) {
  return (
    <section className="territory-summary" aria-label="Resumen territorial">
      <SummaryCard
        title="Defensas"
        icon={Shield}
        territories={ownTerritories}
        variant="own"
        limits={GAME_CONFIG.territoryLimits}
      />

      <SummaryCard
        title="Objetivos"
        icon={Crosshair}
        territories={trackedTerritories}
        variant="target"
      />
    </section>
  );
}
