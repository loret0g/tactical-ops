import { useState } from "react";

import { Plus, Search, Shield, Crosshair, Landmark } from "lucide-react";

import TerritoryCard from "../components/territories/TerritoryCard";
import TerritoryForm from "../components/territories/TerritoryForm";
import TerritoryActionDialog from "../components/territories/TerritoryActionDialog";

import ConfirmDialog from "../components/common/ConfirmDialog";
import TerritoryRow from "../components/common/TerritoryRow";

import useClock from "../hooks/useClock";
import useGame from "../hooks/useGame";

import "./Territories.css";

const territoryLevels = Array.from({ length: 10 }, (_, index) => 10 - index);

export default function Territories() {
  const now = useClock();

  const { territories, addTerritory, updateTerritory, deleteTerritory } =
    useGame();

  // FILTROS

  const [ownership, setOwnership] = useState("own");
  const [type, setType] = useState("all");
  const [level, setLevel] = useState("all");
  const [search, setSearch] = useState("");

  // FORMULARIO DE CREACIÓN Y EDICIÓN

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTerritory, setEditingTerritory] = useState(null);

  // MODAL DE ELIMINACIÓN

  const [deletingTerritory, setDeletingTerritory] = useState(null);

  // MODAL DE ACCIONES OPERATIVAS

  const [activeAction, setActiveAction] = useState(null);

  const isOwnTab = ownership === "own";

  // CANTIDADES

  const ownCount = territories.filter((territory) => territory.isOwn).length;

  const targetCount = territories.filter(
    (territory) => !territory.isOwn,
  ).length;

  // FILTRADO Y ORDENACIÓN

  const filteredTerritories = territories
    .filter((territory) => {
      if (territory.isOwn !== isOwnTab) {
        return false;
      }

      if (type !== "all" && territory.type !== type) {
        return false;
      }

      if (level !== "all" && territory.level !== Number(level)) {
        return false;
      }

      const searchText = [
        territory.type === "bank" ? "banco" : "ciudad",
        territory.level,
        territory.server,
        territory.x,
        territory.y,
        territory.allianceTag,
        ...(territory.adjacentAlliances ?? []),
      ]
        .join(" ")
        .toLowerCase();

      const searchTerms = search
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);

      return searchTerms.every((term) => searchText.includes(term));
    })
    .sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === "bank" ? -1 : 1;
      }

      return b.level - a.level;
    });

  // CAMBIAR PESTAÑA

  function handleOwnershipChange(value) {
    setOwnership(value);
    setType("all");
    setLevel("all");
    setSearch("");
  }

  // CREAR TERRITORIO

  function handleCreate() {
    setEditingTerritory(null);
    setIsFormOpen(true);
  }

  // EDITAR TERRITORIO

  function handleEdit(territory) {
    setEditingTerritory(territory);
    setIsFormOpen(true);
  }

  function handleCloseForm() {
    setIsFormOpen(false);
    setEditingTerritory(null);
  }

  function handleSave(data) {
    if (editingTerritory) {
      updateTerritory(editingTerritory.id, data);
    } else {
      addTerritory(data);
    }

    handleCloseForm();
  }

  // ELIMINAR TERRITORIO

  function handleDelete(territory) {
    setDeletingTerritory(territory);
  }

  function handleConfirmDelete() {
    if (!deletingTerritory) return;

    deleteTerritory(deletingTerritory.id);
    setDeletingTerritory(null);
  }

  function handleCancelDelete() {
    setDeletingTerritory(null);
  }

  // ACCIONES OPERATIVAS

  function handleAction(action, territory) {
    setActiveAction({
      action,
      territory,
    });
  }

  function handleCloseAction() {
    setActiveAction(null);
  }

  return (
    <section className="territories-page">
      {/* CABECERA */}

      <header className="territories-header">
        <div className="territories-heading">
          <span className="territories-eyebrow">GESTIÓN TERRITORIAL</span>

          <h1>Territorios</h1>

          <p>Gestiona nuestras defensas y objetivos.</p>
        </div>

        <button
          type="button"
          className="territories-add-button"
          onClick={handleCreate}
        >
          <Plus size={19} />

          {isOwnTab ? "Añadir territorio conquistado" : "Añadir objetivo"}
        </button>
      </header>

      {/* PESTAÑAS */}

      <div
        className="territories-tabs"
        role="group"
        aria-label="Propiedad del territorio"
      >
        <button
          type="button"
          aria-pressed={isOwnTab}
          className={`territories-tab ${
            isOwnTab ? "territories-tab--active" : ""
          }`}
          onClick={() => handleOwnershipChange("own")}
        >
          <Shield size={18} />
          Propios
          <span className="territories-tab-count">{ownCount}</span>
        </button>

        <button
          type="button"
          aria-pressed={!isOwnTab}
          className={`territories-tab ${
            !isOwnTab ? "territories-tab--active" : ""
          }`}
          onClick={() => handleOwnershipChange("target")}
        >
          <Crosshair size={18} />
          Objetivos
          <span className="territories-tab-count">{targetCount}</span>
        </button>
      </div>

      {/* FILTROS */}

      <div className="territories-filters">
        <div className="territories-search">
          <Search size={18} />

          <input
            type="search"
            aria-label="Buscar territorio"
            placeholder="Buscar territorio..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          aria-label="Tipo de territorio"
          value={type}
          onChange={(event) => setType(event.target.value)}
        >
          <option value="all">Todos los tipos</option>
          <option value="bank">Bancos</option>
          <option value="city">Ciudades</option>
        </select>

        <select
          aria-label="Nivel del territorio"
          value={level}
          onChange={(event) => setLevel(event.target.value)}
        >
          <option value="all">Todos los niveles</option>

          {territoryLevels.map((item) => (
            <option key={item} value={item}>
              Nivel {item}
            </option>
          ))}
        </select>
      </div>

      {/* RESULTADOS */}

      <div className="territories-results">
        {filteredTerritories.length}{" "}
        {filteredTerritories.length === 1 ? "territorio" : "territorios"}
      </div>

      {filteredTerritories.length === 0 ? (
        <div className="territories-empty">
          {isOwnTab ? <Landmark size={34} /> : <Crosshair size={34} />}

          <strong>No hay territorios que mostrar</strong>

          <p>
            {search || type !== "all" || level !== "all"
              ? "Prueba a modificar los filtros."
              : isOwnTab
                ? "Añade un territorio conquistado."
                : "Añade un objetivo que quieras conquistar."}
          </p>
        </div>
      ) : (
        <div className="territories-grid">
          {filteredTerritories.map((territory) => (
            <TerritoryCard
              key={territory.id}
              territory={territory}
              now={now}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onAction={handleAction}
            />
          ))}
        </div>
      )}

      {/* CREAR Y EDITAR */}

      {isFormOpen && (
        <TerritoryForm
          territory={editingTerritory}
          territories={territories}
          isOwn={isOwnTab}
          onSave={handleSave}
          onClose={handleCloseForm}
        />
      )}

      {/* ELIMINAR */}

      {deletingTerritory && (
        <ConfirmDialog
          title="Eliminar territorio"
          description="¿Seguro que quieres eliminar este territorio del seguimiento?"
          confirmLabel="Eliminar territorio"
          onConfirm={handleConfirmDelete}
          onClose={handleCancelDelete}
        >
          <TerritoryRow territory={deletingTerritory} />

          <p className="territories-delete-owner">
            {deletingTerritory.allianceTag || "Sin alianza indicada"}
          </p>
        </ConfirmDialog>
      )}

      {/* RENOVAR, CONQUISTAR Y PERDER */}

      {activeAction && (
        <TerritoryActionDialog
          key={`${activeAction.action}-${activeAction.territory.id}`}
          territory={activeAction.territory}
          action={activeAction.action}
          onUpdate={updateTerritory}
          onDelete={deleteTerritory}
          onClose={handleCloseAction}
        />
      )}
    </section>
  );
}
