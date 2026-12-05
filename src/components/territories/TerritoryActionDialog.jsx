import { useEffect, useRef, useState } from "react";

import {
  X,
  RefreshCw,
  Flag,
  FlagOff,
  Crosshair,
  AlertTriangle,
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
    icon: RefreshCw,
  },
  conquered: {
    title: "Territorio conquistado",
    icon: Flag,
  },
  lost: {
    title: "Territorio perdido",
    icon: FlagOff,
  },
};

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

  const isLost = action === "lost";
  const isConquered = action === "conquered";
  const isRenew = action === "renew";

  const willDelete = isLost && lostAction === "remove";

  const protectionEndsAt = getProtectionEnd(protection);

  const validProtection = canSaveProtection(protection, null, now);

  const canSubmit = willDelete || validProtection;

  const { title, icon: HeaderIcon } = ACTIONS[action];

  const SubmitIcon = isRenew
    ? RefreshCw
    : isConquered
      ? Flag
      : willDelete
        ? FlagOff
        : Crosshair;

  const buttonLabel = isRenew
    ? "Guardar protección"
    : isConquered
      ? "Confirmar conquista"
      : willDelete
        ? "Confirmar pérdida"
        : "Añadir a objetivos";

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

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    setError("");

    if (!willDelete && !canSaveProtection(protection)) {
      setError("Introduce una protección válida.");
      return;
    }

    setSaving(true);

    try {
      // PÉRDIDA: DEJAR DE SEGUIR

      if (willDelete) {
        await onDelete(territory.id);
        onClose();
        return;
      }

      const newProtection = getProtectionEnd(protection);

      // RENOVAR PROTECCIÓN

      if (isRenew) {
        await onUpdate(territory.id, {
          protectionEndsAt: newProtection,
        });
      }

      // CONQUISTAR OBJETIVO

      if (isConquered) {
        await onUpdate(territory.id, {
          isOwn: true,
          allianceTag: GAME_CONFIG.homeAlliance,
          protectionEndsAt: newProtection,
        });
      }

      // PÉRDIDA: AÑADIR A OBJETIVOS

      if (isLost && lostAction === "target") {
        await onUpdate(territory.id, {
          isOwn: false,
          allianceTag: allianceTag.trim(),
          protectionEndsAt: newProtection,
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
        <header className="territory-form-header">
          <div
            className={`territory-form-icon territory-action-icon--${action}`}
          >
            <HeaderIcon size={22} />
          </div>

          <div className="territory-form-heading">
            <h2 id="territory-action-title">{title}</h2>

            <p>
              {isRenew
                ? "Actualiza el vencimiento de la protección."
                : isConquered
                  ? "Registra una nueva conquista."
                  : "Decide qué hacer con el territorio perdido."}
            </p>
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

            <span className="territory-action-owner">
              {territory.allianceTag || "Sin alianza indicada"}
            </span>
          </div>

          {/* RENOVAR PROTECCIÓN */}

          {isRenew && (
            <p className="territory-action-description">
              {territory.isOwn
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
                <label
                  className={`protection-option ${
                    lostAction === "target" ? "protection-option--active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="lostAction"
                    value="target"
                    checked={lostAction === "target"}
                    onChange={() => {
                      setLostAction("target");
                      setError("");
                    }}
                  />

                  <span>Añadir a objetivos para recuperarlo</span>
                </label>

                <label
                  className={`protection-option ${
                    lostAction === "remove" ? "protection-option--active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="lostAction"
                    value="remove"
                    checked={lostAction === "remove"}
                    onChange={() => {
                      setLostAction("remove");
                      setError("");
                    }}
                  />

                  <span>Dejar de seguir este territorio</span>
                </label>
              </div>

              {lostAction === "target" && (
                <label className="territory-form-field">
                  <span>Nueva alianza propietaria</span>

                  <input
                    type="text"
                    placeholder="TAG de la alianza"
                    maxLength={20}
                    value={allianceTag}
                    onChange={(event) => setAllianceTag(event.target.value)}
                  />
                </label>
              )}

              {willDelete && (
                <div className="territory-action-message territory-action-message--danger">
                  <AlertTriangle size={20} />

                  <div>
                    <strong>Dejar de seguir el territorio</strong>

                    <p>
                      Se eliminará de TacticalOps y dejará de aparecer en el
                      dashboard y el calendario.
                    </p>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* NUEVA PROTECCIÓN */}

          {!willDelete && (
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

          {isLost && !willDelete && (
            <p className="territory-action-description">
              El territorio pasará de Propios a Objetivos, conservando sus
              coordenadas, nivel y alianzas colindantes.
            </p>
          )}

          {error && (
            <p className="territory-form-error" role="alert">
              {error}
            </p>
          )}
        </div>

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
                : "Guardando..."
              : buttonLabel}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
