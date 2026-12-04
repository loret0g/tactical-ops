import { Landmark, Castle, MapPin } from "lucide-react";

import AllianceTags from "./AllianceTags";

import "./TerritoryRow.css";

export default function TerritoryRow({ territory }) {
  const isBank = territory.type === "bank";

  const TerritoryIcon = isBank ? Landmark : Castle;

  const adjacentAlliances = territory.adjacentAlliances ?? [];

  return (
    <div className="territory-row">
      <div
        className={`territory-row-icon ${
          isBank ? "territory-row-icon--bank" : "territory-row-icon--city"
        }`}
      >
        <TerritoryIcon size={20} />
      </div>

      <div className="territory-row-content">
        <strong className="territory-row-title">
          {isBank ? "Banco" : "Ciudad"} Nv. {territory.level}
        </strong>

        <div className="territory-row-location">
          <MapPin size={13} />

          <span>
            #{territory.server} · X:{territory.x} Y:{territory.y}
          </span>
        </div>

        {adjacentAlliances.length > 0 && (
          <div className="territory-row-adjacent">
            <span className="territory-row-adjacent-label">Colindantes</span>

            <AllianceTags tags={adjacentAlliances} />
          </div>
        )}
      </div>
    </div>
  );
}
