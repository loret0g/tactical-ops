import { useEffect, useRef, useState } from "react";

import { X, Save, Landmark, Pencil, Crosshair } from "lucide-react";

import ProtectionFields from "./ProtectionFields";
import AdjacentAlliancesField from "./AdjacentAlliancesField";

import useClock from "../../hooks/useClock";

import {
  getInitialProtection,
  getProtectionEnd,
  canSaveProtection,
} from "../../utils/protectionForm";

import { GAME_CONFIG } from "../../config/game";

import "./TerritoryForm.css";

const territoryLevels = Array.from({ length: 10 }, (_, index) => 10 - index);

// =========================
// ESTADO INICIAL
// =========================

function getInitialForm(territory) {
  return {
    type: territory?.type ?? "bank",
    level: String(territory?.level ?? ""),
    server: String(territory?.server ?? ""),
    x: String(territory?.x ?? ""),
    y: String(territory?.y ?? ""),
    allianceTag: territory?.allianceTag ?? "",
    adjacentAlliances: territory?.adjacentAlliances ?? [],

    ...getInitialProtection(territory?.protectionEndsAt),
  };
}

// =========================
// COMPONENTE
// =========================

export default function TerritoryForm({
  territory,
  territories,
  isOwn = true,
  onSave,
  onClose,
}) {
  const dialogRef = useRef(null);

  const now = useClock();

  const isEditing = territory != null;

  const ownTerritory = territory?.isOwn ?? isOwn;

  const [form, setForm] = useState(() => getInitialForm(territory));

  const [error, setError] = useState("");

  const [saving, setSaving] = useState(false);

  const originalProtectionEndsAt = territory?.protectionEndsAt ?? null;

  const protectionEndsAt = getProtectionEnd(form, originalProtectionEndsAt);

  const validProtection = canSaveProtection(
    form,
    originalProtectionEndsAt,
    now,
  );

  const title = isEditing
    ? "Editar territorio"
    : ownTerritory
      ? "Añadir territorio conquistado"
      : "Añadir objetivo";

  const buttonLabel = isEditing
    ? "Guardar cambios"
    : ownTerritory
      ? "Añadir territorio conquistado"
      : "Añadir objetivo";

  const HeaderIcon = isEditing ? Pencil : ownTerritory ? Landmark : Crosshair;

  // =========================
  // MODAL
  // =========================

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

  // =========================
  // FORMULARIO
  // =========================

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  function updateProtection(value) {
    setForm((previous) => ({
      ...previous,
      ...value,
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    setError("");

    const server = Number(form.server);
    const level = Number(form.level);
    const x = Number(form.x);
    const y = Number(form.y);

    const duplicate = territories.some(
      (item) =>
        item.id !== territory?.id &&
        item.server === server &&
        item.x === x &&
        item.y === y,
    );

    if (duplicate) {
      setError("Ya existe un territorio registrado en esas coordenadas.");

      return;
    }

    if (!canSaveProtection(form, originalProtectionEndsAt)) {
      setError("Introduce una protección válida.");

      return;
    }

    setSaving(true);

    try {
      await onSave({
        type: form.type,
        level,
        server,
        x,
        y,
        isOwn: ownTerritory,

        allianceTag: ownTerritory
          ? GAME_CONFIG.homeAlliance
          : form.allianceTag.trim(),

        protectionEndsAt: getProtectionEnd(form, originalProtectionEndsAt),

        adjacentAlliances: form.adjacentAlliances,
      });
    } catch (error) {
      console.error("Error al guardar el territorio:", error);

      if (error.code === "23505") {
        setError("Ya existe un territorio registrado en esas coordenadas.");
      } else {
        setError("No se ha podido guardar el territorio. Inténtalo de nuevo.");
      }
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // RENDER
  // =========================

  return (
    <dialog
      ref={dialogRef}
      className="territory-dialog"
      aria-labelledby="territory-form-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!saving) {
          onClose();
        }
      }}
    >
      <form className="territory-form" onSubmit={handleSubmit}>
        <header className="territory-form-header">
          <div className="territory-form-icon">
            <HeaderIcon size={22} />
          </div>

          <div className="territory-form-heading">
            <h2 id="territory-form-title">{title}</h2>

            <p>
              {isEditing
                ? "Actualiza los datos del territorio."
                : ownTerritory
                  ? "Registra una nueva conquista de RR91."
                  : "Registra un territorio que queremos conquistar."}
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
          {/* DATOS DEL TERRITORIO */}

          <section className="territory-form-section">
            <h3>Datos del territorio</h3>

            <div className="territory-form-grid">
              <label className="territory-form-field">
                <span>Tipo de territorio</span>

                <select
                  value={form.type}
                  onChange={(event) => updateField("type", event.target.value)}
                  required
                >
                  <option value="bank">Banco</option>
                  <option value="city">Ciudad</option>
                </select>
              </label>

              <label className="territory-form-field">
                <span>Nivel</span>

                <select
                  value={form.level}
                  onChange={(event) => updateField("level", event.target.value)}
                  required
                >
                  <option value="">Seleccionar nivel</option>

                  {territoryLevels.map((level) => (
                    <option key={level} value={level}>
                      Nivel {level}
                    </option>
                  ))}
                </select>
              </label>

              <label
                className={`territory-form-field ${
                  ownTerritory ? "territory-form-field--full" : ""
                }`}
              >
                <span>Servidor del territorio</span>

                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="8188"
                  value={form.server}
                  onChange={(event) =>
                    updateField("server", event.target.value)
                  }
                  required
                />
              </label>

              {!ownTerritory && (
                <label className="territory-form-field">
                  <span>TAG de la alianza</span>

                  <input
                    type="text"
                    placeholder="Ej. EPEX"
                    maxLength={20}
                    value={form.allianceTag}
                    onChange={(event) =>
                      updateField("allianceTag", event.target.value)
                    }
                  />
                </label>
              )}

              <label className="territory-form-field">
                <span>Coordenada X</span>

                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="599"
                  value={form.x}
                  onChange={(event) => updateField("x", event.target.value)}
                  required
                />
              </label>

              <label className="territory-form-field">
                <span>Coordenada Y</span>

                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="299"
                  value={form.y}
                  onChange={(event) => updateField("y", event.target.value)}
                  required
                />
              </label>
            </div>
          </section>

          {/* PROTECCIÓN */}

          <ProtectionFields
            value={form}
            onChange={updateProtection}
            protectionEndsAt={protectionEndsAt}
            originalProtectionEndsAt={originalProtectionEndsAt}
          />

          {/* TERRENOS COLINDANTES */}

          <AdjacentAlliancesField
            value={form.adjacentAlliances}
            onChange={(value) => updateField("adjacentAlliances", value)}
          />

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
            className="territory-form-save"
            disabled={!validProtection || saving}
          >
            <Save size={17} />

            {saving ? "Guardando..." : buttonLabel}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
