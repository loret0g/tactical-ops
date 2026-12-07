import TerritorySummary from "../components/dashboard/TerritorySummary";
import UpcomingDefenses from "../components/dashboard/UpcomingDefenses";
import TrackedTargets from "../components/dashboard/TrackedTargets";

import useClock from "../hooks/useClock";
import useGame from "../hooks/useGame";

import "./Dashboard.css";

export default function Dashboard() {
  const now = useClock();
  const { territories } = useGame();

  const ownTerritories = territories.filter(
    (territory) => territory.status === "own",
  );

  const trackedTerritories = territories.filter(
    (territory) => territory.status === "target",
  );

  return (
    <section className="dashboard">
      <TerritorySummary
        ownTerritories={ownTerritories}
        trackedTerritories={trackedTerritories}
      />

      <UpcomingDefenses territories={ownTerritories} now={now} />

      <TrackedTargets territories={trackedTerritories} now={now} />
    </section>
  );
}
