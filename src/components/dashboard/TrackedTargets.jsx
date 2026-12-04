import { Crosshair } from "lucide-react";

import TerritoryRow from "../common/TerritoryRow";
import Countdown from "../common/Countdown";
import CollapsibleSection from "../common/CollapsibleSection";

import {
  getProtectionStatus,
  formatProtectionDate,
  formatProtectionHour,
} from "../../utils/protection";

export default function TrackedTargets({ territories, now }) {
  const sortedTerritories = [...territories].sort((a, b) => {
    const statusA = getProtectionStatus(a.protectionEndsAt, now);
    const statusB = getProtectionStatus(b.protectionEndsAt, now);

    const priority = {
      expired: 0,
      expiring: 1,
      protected: 1,
      unknown: 2,
    };

    const difference = priority[statusA] - priority[statusB];

    if (difference !== 0) {
      return difference;
    }

    if (priority[statusA] === 1) {
      return new Date(a.protectionEndsAt) - new Date(b.protectionEndsAt);
    }

    return b.level - a.level;
  });

  return (
    <CollapsibleSection
      id="targets"
      title="Objetivos en seguimiento"
      icon={Crosshair}
      count={sortedTerritories.length}
      variant="target"
      defaultOpen={true}
    >
      {sortedTerritories.length === 0 && (
        <div className="dashboard-empty">
          <Crosshair size={32} />

          <strong>No hay objetivos registrados</strong>

          <p>Los próximos objetivos aparecerán aquí.</p>
        </div>
      )}

      {sortedTerritories.map((territory) => {
        const status = getProtectionStatus(territory.protectionEndsAt, now);

        const hasProtection = status === "protected" || status === "expiring";

        return (
          <article
            key={territory.id}
            className={`target-card target-card--${status}`}
          >
            <div className="target-card-header">
              <TerritoryRow territory={territory} />

              <div className="target-alliance">
                <strong>
                  {territory.allianceTag
                    ? `[${territory.allianceTag}]`
                    : "Sin alianza indicada"}
                </strong>
              </div>
            </div>

            <div className="target-card-footer">
              <Countdown
                protectionEndsAt={territory.protectionEndsAt}
                now={now}
              />

              {hasProtection && (
                <span className="target-expiration">
                  {formatProtectionDate(territory.protectionEndsAt)}
                  {" · "}
                  {formatProtectionHour(territory.protectionEndsAt)}
                </span>
              )}
            </div>
          </article>
        );
      })}
    </CollapsibleSection>
  );
}
