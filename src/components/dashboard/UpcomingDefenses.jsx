import { Shield, ShieldAlert, CircleHelp } from "lucide-react";

import ProtectionGroup from "./ProtectionGroup";
import TerritoryRow from "../common/TerritoryRow";
import CollapsibleSection from "../common/CollapsibleSection";

import { groupTerritoriesByProtection } from "../../utils/protection";

export default function UpcomingDefenses({ territories, now }) {
  const { upcoming, expired, unknown } = groupTerritoriesByProtection(
    territories,
    now,
  );

  const upcomingCount = upcoming.reduce(
    (total, group) => total + group.territories.length,
    0,
  );

  const upcomingSubtitle = `${upcomingCount} ${
    upcomingCount === 1 ? "territorio" : "territorios"
  } · ${upcoming.length} ${
    upcoming.length === 1 ? "vencimiento" : "vencimientos"
  }`;

  return (
    <>
      {/* TERRITORIOS SIN PROTECCIÓN */}

      {expired.length > 0 && (
        <CollapsibleSection
          id="unprotected"
          title="Sin protección"
          icon={ShieldAlert}
          count={expired.length}
          variant="expired"
          defaultOpen={false}
        >
          <div className="dashboard-territory-list">
            {expired.map((territory) => (
              <TerritoryRow key={territory.id} territory={territory} />
            ))}
          </div>
        </CollapsibleSection>
      )}

      {/* PRÓXIMAS DEFENSAS */}

      <CollapsibleSection
        id="defenses"
        title="Próximas defensas"
        icon={Shield}
        count={upcomingCount}
        subtitle={upcomingSubtitle}
        variant="defense"
        defaultOpen={true}
      >
        {upcoming.length === 0 && (
          <div className="dashboard-empty">
            <Shield size={32} />

            <strong>
              {territories.length === 0
                ? "No hay territorios propios"
                : "No hay próximas defensas"}
            </strong>

            <p>
              {territories.length === 0
                ? "Nuestros territorios aparecerán aquí."
                : "No hay protecciones activas registradas."}
            </p>
          </div>
        )}

        {upcoming.map((group) => (
          <ProtectionGroup
            key={group.protectionEndsAt}
            protectionEndsAt={group.protectionEndsAt}
            territories={group.territories}
            now={now}
          />
        ))}
      </CollapsibleSection>

      {/* PROTECCIONES PENDIENTES DE REGISTRAR */}

      {unknown.length > 0 && (
        <CollapsibleSection
          id="unknown-protections"
          title="Pendientes de registrar"
          icon={CircleHelp}
          count={unknown.length}
          variant="unknown"
          defaultOpen={false}
        >
          <div className="dashboard-territory-list">
            {unknown.map((territory) => (
              <TerritoryRow key={territory.id} territory={territory} />
            ))}
          </div>
        </CollapsibleSection>
      )}
    </>
  );
}
