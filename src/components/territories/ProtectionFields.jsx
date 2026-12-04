import { Clock } from "lucide-react";

import Countdown from "../common/Countdown";
import useClock from "../../hooks/useClock";

import {
  formatProtectionDate,
  formatProtectionHour,
} from "../../utils/protection";

import { GAME_CONFIG } from "../../config/game";

import "./ProtectionFields.css";

const protectionOptions = [
  { value: "none", label: "Sin protección" },
  { value: "date", label: "Con protección" },
];

export default function ProtectionFields({
  value,
  onChange,
  protectionEndsAt,
  originalProtectionEndsAt = null,
  title = "Protección",
}) {
  const now = useClock();

  const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const hasCompleteDate =
    value.protectionDate !== "" && value.protectionHour !== "";

  const hasValidProtection =
    protectionEndsAt !== null &&
    protectionEndsAt !== "none" &&
    new Date(protectionEndsAt).getTime() > now;

  const isUnchangedProtection =
    protectionEndsAt !== null && protectionEndsAt === originalProtectionEndsAt;

  function updateField(field, fieldValue) {
    onChange({
      ...value,
      [field]: fieldValue,
    });
  }

  return (
    <section className="territory-form-section">
      <h3>{title}</h3>

      <div className="protection-options">
        {protectionOptions.map((option) => (
          <label
            key={option.value}
            className={`protection-option ${
              value.protectionMode === option.value
                ? "protection-option--active"
                : ""
            }`}
          >
            <input
              type="radio"
              name="protectionMode"
              value={option.value}
              checked={value.protectionMode === option.value}
              onChange={(event) =>
                updateField("protectionMode", event.target.value)
              }
              required
            />

            <span>{option.label}</span>
          </label>
        ))}
      </div>

      {value.protectionMode === "date" && (
        <>
          <div className="territory-form-grid">
            <label className="territory-form-field">
              <span>Fecha de vencimiento</span>

              <input
                type="date"
                value={value.protectionDate}
                onChange={(event) =>
                  updateField("protectionDate", event.target.value)
                }
                required
              />
            </label>

            <label className="territory-form-field">
              <span>Hora de vencimiento</span>

              <input
                type="time"
                step="60"
                value={value.protectionHour}
                onChange={(event) =>
                  updateField("protectionHour", event.target.value)
                }
                required
              />
            </label>
          </div>

          <div className="protection-quick-hours">
            <span className="protection-quick-label">Horas habituales</span>

            <div className="protection-hours-grid">
              {GAME_CONFIG.battleHours.map((hour) => (
                <button
                  key={hour}
                  type="button"
                  aria-pressed={value.protectionHour === hour}
                  className={`protection-hour-button ${
                    value.protectionHour === hour
                      ? "protection-hour-button--active"
                      : ""
                  }`}
                  onClick={() => updateField("protectionHour", hour)}
                >
                  {hour}
                </button>
              ))}
            </div>
          </div>

          <small className="territory-form-hint">
            Horario local: {localTimeZone}
          </small>

          <div className="protection-preview">
            {hasValidProtection ? (
              <>
                <div className="protection-preview-label">
                  <Clock size={16} />

                  <span>Tiempo restante de protección</span>
                </div>

                <Countdown protectionEndsAt={protectionEndsAt} now={now} />

                <div className="protection-preview-expiration">
                  {formatProtectionDate(protectionEndsAt)}
                  {" · "}
                  {formatProtectionHour(protectionEndsAt)}

                  {localTimeZone !== GAME_CONFIG.timeZone &&
                    " (horario español)"}
                </div>
              </>
            ) : hasCompleteDate ? (
              <>
                <strong className="protection-preview-warning">
                  {isUnchangedProtection
                    ? "La protección ha vencido"
                    : "Fecha de vencimiento no válida"}
                </strong>

                <span>
                  {isUnchangedProtection
                    ? "Puedes conservar la fecha original o actualizar la protección."
                    : "Selecciona una fecha y hora futuras válidas."}
                </span>
              </>
            ) : (
              <>
                <div className="protection-preview-label">
                  <Clock size={16} />

                  <span>Tiempo restante de protección</span>
                </div>

                <span>
                  Selecciona la fecha y la hora para visualizar el contador.
                </span>
              </>
            )}
          </div>
        </>
      )}

      {value.protectionMode === "none" && (
        <div className="protection-preview protection-preview--none">
          <strong>Sin protección activa</strong>

          <span>El territorio aparecerá como desprotegido.</span>
        </div>
      )}
    </section>
  );
}
