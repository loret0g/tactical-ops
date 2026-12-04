import { Pencil, Trash2, RefreshCw, Flag, FlagOff } from "lucide-react";

import TerritoryRow from "../common/TerritoryRow";
import Countdown from "../common/Countdown";

import {
  getProtectionStatus,
  formatProtectionDate,
  formatProtectionHour,
} from "../../utils/protection";

import "./TerritoryCard.css";

export default function TerritoryCard({
  territory,
  now,
  onEdit,
  onDelete,
  onAction,
}) {
  const status = getProtectionStatus(territory.protectionEndsAt, now);

  const hasProtection = status === "protected" || status === "expiring";

  const isOwn = territory.isOwn;

  return (
    <article className="territory-card">
      <div className="territory-card-header">
        <TerritoryRow territory={territory} />

        <div
          className={`territory-card-owner ${
            isOwn ? "territory-card-owner--own" : "territory-card-owner--target"
          }`}
        >
          {territory.allianceTag || "Sin alianza indicada"}
        </div>
      </div>

      {/* PROTECCIÓN */}

      <div className="territory-card-protection">
        <Countdown protectionEndsAt={territory.protectionEndsAt} now={now} />

        {hasProtection && (
          <span className="territory-card-expiration">
            {formatProtectionDate(territory.protectionEndsAt)}
            {" · "}
            {formatProtectionHour(territory.protectionEndsAt)}
          </span>
        )}
      </div>

      {/* ACCIONES OPERATIVAS */}

      <div className="territory-card-operations">
        <button
          type="button"
          className="territory-operation territory-operation--renew"
          onClick={() => onAction("renew", territory)}
        >
          <RefreshCw size={16} />
          Renovar protección
        </button>

        {isOwn ? (
          <button
            type="button"
            className="territory-operation territory-operation--lost"
            onClick={() => onAction("lost", territory)}
          >
            <FlagOff size={16} />
            Perdido
          </button>
        ) : (
          <button
            type="button"
            className="territory-operation territory-operation--conquered"
            onClick={() => onAction("conquered", territory)}
          >
            <Flag size={16} />
            Conquistado
          </button>
        )}
      </div>

      {/* ACCIONES SECUNDARIAS */}

      <div className="territory-card-actions">
        <button
          type="button"
          className="territory-card-edit"
          onClick={() => onEdit(territory)}
        >
          <Pencil size={15} />
          Editar
        </button>

        <button
          type="button"
          className="territory-card-delete"
          title="Eliminar territorio"
          aria-label="Eliminar territorio"
          onClick={() => onDelete(territory)}
        >
          <Trash2 size={17} />
        </button>
      </div>
    </article>
  );
}
