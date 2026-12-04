import { Shield, Crosshair } from "lucide-react";
import TerritoryRow from "../common/TerritoryRow";

export default function OperationGroup({ territories, type }) {
  if (!territories.length) return null;

  const isDefense = type === "defense";

  const Icon = isDefense ? Shield : Crosshair;
  const title = isDefense ? "Defensas" : "Objetivos";

  return (
    <section className={`operation-group operation-group--${type}`}>
      <div className="operation-group-header">
        <div className="operation-group-title">
          <Icon size={17} />
          <h3>{title}</h3>
        </div>

        <span className="operation-group-count">{territories.length}</span>
      </div>

      <div className="operation-group-list">
        {territories.map((territory) => (
          <div key={territory.id} className="operation-group-territory">
            <TerritoryRow territory={territory} />

            {!isDefense && (
              <span className="operation-group-owner">
                {territory.allianceTag
                  ? `[${territory.allianceTag}]`
                  : "Sin alianza indicada"}
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
