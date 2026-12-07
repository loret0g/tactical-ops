import { useEffect, useRef, useState } from "react";

import {
  X,
  RefreshCw,
  Flag,
  FlagOff,
  Crosshair,
  AlertTriangle,
  Archive,
  Trash2,
} from "lucide-react";

import TerritoryRow from "../common/TerritoryRow";
import ProtectionFields from "./ProtectionFields";

import useClock from "../../hooks/useClock";

import {
  getEmptyProtection,
  getProtectionEnd,
  canSaveProtection,
} from "../../utils/protectionForm";

import { GAME_CONFIG } from "../../config/game";

import "./TerritoryForm.css";
import "./TerritoryActionDialog.css";

const ACTIONS = {
  renew: {
    title: "Renovar protección",
    description: "Actualiza el vencimiento de la protección.",
    icon: RefreshCw,
  },
  conquered: {
    title: "Territorio conquistado",
    description: "Registra una nueva conquista.",
    icon: Flag,
  },
  lost: {
    title: "Territorio perdido",
    description: "Decide qué hacer con el territorio perdido.",
    icon: FlagOff,
  },
  archive: {
    title: "Archivar territorio",
    description: "Deja de seguir el territorio sin eliminarlo.",
    icon: Archive,
  },
  restore: {
    title: "Añadir a objetivos",
    description: "Recupera el seguimiento de este territorio.",
    icon: Crosshair,
  },
};

const LOST_OPTIONS = [
  {
    value: "target",
    label: "Añadir a objetivos para recuperarlo",
  },
  {
    value: "archive",
    label: "Archivar territorio",
  },
  {
    value: "remove",
    label: "Eliminar definitivamente",
  },
];

export default function TerritoryActionDialog({
  territory,
  action,
  onUpdate,
  onDelete,
  onClose,
}) {
  const dialogRef = useRef(null);
  const now = useClock();

  const [lostAction, setLostAction] = useState("target");
  const [allianceTag, setAllianceTag] = useState("");
  const [protection, setProtection] = useState(() =>
    getEmptyProtection("date"),
  );

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // TIPO DE ACCIÓN

  const isLost = action === "lost";
  const isConquered = action === "conquered";
  const isRenew = action === "renew";
  const isArchive = action === "archive";
  const isRestore = action === "restore";

  // RESULTADO DE LA OPERACIÓN

  const willDelete = isLost && lostAction === "remove";

  const willArchive = isArchive || (isLost && lostAction === "archive");

  const willBecomeTarget = isRestore || (isLost && lostAction === "target");

  const needsProtection = isRenew || isConquered || willBecomeTarget;

  // VALIDACIÓN

  const protectionEndsAt = needsProtection
    ? getProtectionEnd(protection)
    : null;

  const validProtection =
    !needsProtection || canSaveProtection(protection, null, now);

  const canSubmit = validProtection;

  // CONFIGURACIÓN DEL MODAL

  const { title, description, icon: HeaderIcon } = ACTIONS[action];

  const SubmitIcon = willDelete
    ? Trash2
    : willArchive
      ? Archive
      : isRenew
        ? RefreshCw
        : isConquered
          ? Flag
          : Crosshair;

  const buttonLabel = willDelete
    ? "Eliminar definitivamente"
    : willArchive
      ? "Archivar territorio"
      : isRenew
        ? "Guardar protección"
        : isConquered
          ? "Confirmar conquista"
          : "Añadir a objetivos";

  /* =========================
     APERTURA DEL MODAL
  ========================= */

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  /* =========================
     GUARDAR OPERACIÓN
  ========================= */

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    setError("");

    if (!canSubmit) {
      setError("Introduce una protección válida.");
      return;
    }

    setSaving(true);

    try {
      // ELIMINAR DEFINITIVAMENTE

      if (willDelete) {
        await onDelete(territory.id);
      }

      // ARCHIVAR TERRITORIO
      else if (willArchive) {
        await onUpdate(territory.id, {
          status: "archived",
          allianceTag: "",
          protectionEndsAt: null,
        });
      }

      // RENOVAR PROTECCIÓN
      else if (isRenew) {
        await onUpdate(territory.id, {
          protectionEndsAt,
        });
      }

      // CONQUISTAR TERRITORIO
      else if (isConquered) {
        await onUpdate(territory.id, {
          status: "own",
          allianceTag: GAME_CONFIG.homeAlliance,
          protectionEndsAt,
        });
      }

      // AÑADIR A OBJETIVOS
      else if (willBecomeTarget) {
        await onUpdate(territory.id, {
          status: "target",
          allianceTag: allianceTag.trim(),
          protectionEndsAt,
        });
      }

      onClose();
    } catch (error) {
      console.error("Error en la operación:", error);

      setError("No se ha podido completar la operación. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="territory-dialog"
      aria-labelledby="territory-action-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!saving) {
          onClose();
        }
      }}
    >
      <form className="territory-form" onSubmit={handleSubmit}>
        {/* CABECERA */}

        <header className="territory-form-header">
          <div
            className={`territory-form-icon territory-action-icon--${action}`}
          >
            <HeaderIcon size={22} />
          </div>

          <div className="territory-form-heading">
            <h2 id="territory-action-title">{title}</h2>

            <p>{description}</p>
          </div>

          <button
            type="button"
            className="territory-form-close"
            aria-label="Cerrar formulario"
            onClick={onClose}
            disabled={saving}
          >
            <X size={22} />
          </button>
        </header>

        <div className="territory-form-body" inert={saving}>
          {/* TERRITORIO SELECCIONADO */}

          <div className="territory-action-preview">
            <TerritoryRow territory={territory} />

            {territory.status === "archived" ? (
              <span className="territory-action-owner territory-action-owner--archived">
                Archivado
              </span>
            ) : (
              <span className="territory-action-owner">
                {territory.allianceTag || "Sin alianza indicada"}
              </span>
            )}
          </div>

          {/* RENOVAR PROTECCIÓN */}

          {isRenew && (
            <p className="territory-action-description">
              {territory.status === "own"
                ? "El territorio seguirá siendo nuestro."
                : "El territorio seguirá formando parte de nuestros objetivos."}
            </p>
          )}

          {/* CONQUISTADO */}

          {isConquered && (
            <div className="territory-action-message territory-action-message--success">
              <Flag size={18} />

              <span>
                El territorio pasará a ser propiedad de{" "}
                {GAME_CONFIG.homeAlliance}.
              </span>
            </div>
          )}

          {/* PERDIDO */}

          {isLost && (
            <section className="territory-form-section">
              <h3>¿Qué hacemos con este territorio?</h3>

              <div className="protection-options">
                {LOST_OPTIONS.map(({ value, label }) => (
                  <label
                    key={value}
                    className={`protection-option ${
                      lostAction === value ? "protection-option--active" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="lostAction"
                      value={value}
                      checked={lostAction === value}
                      onChange={() => {
                        setLostAction(value);
                        setError("");
                      }}
                    />

                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </section>
          )}

          {/* ARCHIVAR */}

          {willArchive && (
            <div className="territory-action-message territory-action-message--archive">
              <Archive size={20} />

              <div>
                <strong>Archivar territorio</strong>

                <p>
                  El territorio dejará de aparecer en el dashboard y el
                  calendario, pero conservará su nivel, servidor, coordenadas y
                  alianzas colindantes.
                </p>

                <p>
                  Se eliminarán la alianza propietaria y la protección anterior.
                  Podrás recuperarlo desde Archivados cuando quieras.
                </p>
              </div>
            </div>
          )}

          {/* ELIMINAR DEFINITIVAMENTE */}

          {willDelete && (
            <div className="territory-action-message territory-action-message--danger">
              <AlertTriangle size={20} />

              <div>
                <strong>Eliminar definitivamente</strong>

                <p>
                  El territorio y todos sus datos se eliminarán de TacticalOps.
                  Esta acción no se puede deshacer.
                </p>
              </div>
            </div>
          )}

          {/* NUEVA ALIANZA PROPIETARIA */}

          {willBecomeTarget && (
            <label className="territory-form-field">
              <span>
                {isRestore
                  ? "Alianza propietaria actual"
                  : "Nueva alianza propietaria"}
              </span>

              <input
                type="text"
                placeholder="TAG de la alianza"
                maxLength={20}
                value={allianceTag}
                onChange={(event) => setAllianceTag(event.target.value)}
              />
            </label>
          )}

          {/* NUEVA PROTECCIÓN */}

          {needsProtection && (
            <ProtectionFields
              value={protection}
              onChange={(value) => {
                setProtection(value);
                setError("");
              }}
              protectionEndsAt={protectionEndsAt}
              title="Nueva protección"
            />
          )}

          {/* INFORMACIÓN DEL CAMBIO */}

          {willBecomeTarget && (
            <p className="territory-action-description">
              El territorio pasará de {isRestore ? "Archivados" : "Propios"} a
              Objetivos, conservando sus coordenadas, nivel y alianzas
              colindantes.
            </p>
          )}

          {/* ERRORES */}

          {error && (
            <p className="territory-form-error" role="alert">
              {error}
            </p>
          )}
        </div>

        {/* BOTONES */}

        <footer className="territory-form-footer">
          <button
            type="button"
            className="territory-form-cancel"
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </button>

          <button
            type="submit"
            className={`territory-form-save ${
              willDelete
                ? "territory-action-save--danger"
                : isConquered
                  ? "territory-action-save--success"
                  : ""
            }`}
            disabled={!canSubmit || saving}
          >
            <SubmitIcon size={17} />

            {saving
              ? willDelete
                ? "Eliminando..."
                : willArchive
                  ? "Archivando..."
                  : "Guardando..."
              : buttonLabel}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
