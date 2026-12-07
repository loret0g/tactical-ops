import {
  Pencil,
  Trash2,
  RefreshCw,
  Flag,
  FlagOff,
  Archive,
  Crosshair,
} from "lucide-react";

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
  const { status } = territory;

  const protectionStatus = getProtectionStatus(territory.protectionEndsAt, now);

  const hasProtection =
    protectionStatus === "protected" || protectionStatus === "expiring";

  return (
    <article className="territory-card">
      {/* CABECERA */}

      <div className="territory-card-header">
        <TerritoryRow territory={territory} />

        {status !== "archived" && (
          <div
            className={`territory-card-owner ${
              status === "own"
                ? "territory-card-owner--own"
                : "territory-card-owner--target"
            }`}
          >
            {territory.allianceTag || "Sin alianza indicada"}
          </div>
        )}

        {status === "archived" && (
          <div className="territory-card-owner territory-card-owner--archived">
            <Archive size={14} />
            Archivado
          </div>
        )}
      </div>

      {/* PROTECCIÓN */}

      {status !== "archived" && (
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
      )}

      {/* ACCIONES OPERATIVAS */}

      <div className="territory-card-operations">
        {status !== "archived" && (
          <button
            type="button"
            className="territory-operation territory-operation--renew"
            onClick={() => onAction("renew", territory)}
          >
            <RefreshCw size={16} />
            Renovar protección
          </button>
        )}

        {status === "own" && (
          <button
            type="button"
            className="territory-operation territory-operation--lost"
            onClick={() => onAction("lost", territory)}
          >
            <FlagOff size={16} />
            Perdido
          </button>
        )}

        {status === "archived" && (
          <button
            type="button"
            className="territory-operation territory-operation--restore"
            onClick={() => onAction("restore", territory)}
          >
            <Crosshair size={16} />
            Añadir a objetivos
          </button>
        )}

        {(status === "target" || status === "archived") && (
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

        {status === "target" && (
          <button
            type="button"
            className="territory-card-archive"
            title="Archivar territorio"
            aria-label="Archivar territorio"
            onClick={() => onAction("archive", territory)}
          >
            <Archive size={16} />
            Archivar
          </button>
        )}

        <button
          type="button"
          className="territory-card-delete"
          title="Eliminar definitivamente"
          aria-label="Eliminar definitivamente"
          onClick={() => onDelete(territory)}
        >
          <Trash2 size={17} />
        </button>
      </div>
    </article>
  );
}
