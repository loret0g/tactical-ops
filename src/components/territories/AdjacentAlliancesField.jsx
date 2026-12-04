import { useState } from "react";
import { Plus } from "lucide-react";

import AllianceTags from "../common/AllianceTags";

import "./AdjacentAlliancesField.css";

export default function AdjacentAlliancesField({ value = [], onChange }) {
  const [input, setInput] = useState("");

  const tag = input.trim();

  const isDuplicate = value.some(
    (item) => item.toLowerCase() === tag.toLowerCase(),
  );

  function handleAdd() {
    if (!tag || isDuplicate) return;

    onChange([...value, tag]);
    setInput("");
  }

  function handleRemove(tagToRemove) {
    onChange(value.filter((item) => item !== tagToRemove));
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      handleAdd();
    }
  }

  return (
    <section className="territory-form-section">
      <h3>Terrenos colindantes</h3>

      <p className="adjacent-alliances-description">
        Alianzas con terrenos colindantes a este territorio.
      </p>

      <div className="adjacent-alliances-input">
        <label className="territory-form-field">
          <input
            type="text"
            aria-label="TAG de la alianza colindante"
            placeholder="Ej. EPEX"
            maxLength={20}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
          />
        </label>

        <button
          type="button"
          className="adjacent-alliances-add"
          disabled={!tag || isDuplicate}
          onClick={handleAdd}
        >
          <Plus size={16} />
          Añadir
        </button>
      </div>

      {isDuplicate && (
        <small className="adjacent-alliances-warning">
          Esta alianza ya está registrada.
        </small>
      )}

      {value.length > 0 ? (
        <AllianceTags tags={value} onRemove={handleRemove} />
      ) : (
        <small className="adjacent-alliances-empty">
          Sin colindantes registrados
        </small>
      )}

      <small className="territory-form-hint">
        Pulsa Enter o Añadir para registrar cada TAG.
      </small>
    </section>
  );
}
