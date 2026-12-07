import { useState } from "react";

import {
  Plus,
  Search,
  Shield,
  Crosshair,
  Landmark,
  Archive,
} from "lucide-react";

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

  const [status, setStatus] = useState("own");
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

  // PESTAÑAS

  const tabs = [
    {
      value: "own",
      label: "Propios",
      icon: Shield,
    },
    {
      value: "target",
      label: "Objetivos",
      icon: Crosshair,
    },
    {
      value: "archived",
      label: "Archivados",
      icon: Archive,
    },
  ];

  // CANTIDADES

  const counts = {
    own: territories.filter((territory) => territory.status === "own").length,

    target: territories.filter((territory) => territory.status === "target")
      .length,

    archived: territories.filter((territory) => territory.status === "archived")
      .length,
  };

  // FILTRADO Y ORDENACIÓN

  const filteredTerritories = territories
    .filter((territory) => {
      if (territory.status !== status) {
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
      // Primero bancos, después ciudades
      if (a.type !== b.type) {
        return a.type === "bank" ? -1 : 1;
      }

      // Nivel descendente y coordenada X descendente
      return b.level - a.level || b.x - a.x;
    });

  // ESTADO VACÍO

  const emptyMessages = {
    own: "Añade un territorio conquistado.",
    target: "Añade un objetivo que quieras conquistar.",
    archived: "Aquí aparecerán los territorios que decidas archivar.",
  };

  const emptyIcons = {
    own: Landmark,
    target: Crosshair,
    archived: Archive,
  };

  const EmptyIcon = emptyIcons[status];

  // CAMBIAR PESTAÑA

  function handleStatusChange(value) {
    setStatus(value);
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

  async function handleSave(data, restoredTerritoryId = null) {
    if (editingTerritory) {
      await updateTerritory(editingTerritory.id, data);
    } else if (restoredTerritoryId) {
      await updateTerritory(restoredTerritoryId, data);
    } else {
      await addTerritory(data);
    }

    handleCloseForm();
  }

  // ELIMINAR TERRITORIO

  function handleDelete(territory) {
    setDeletingTerritory(territory);
  }

  async function handleConfirmDelete() {
    if (!deletingTerritory) return;

    await deleteTerritory(deletingTerritory.id);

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

      {status !== "archived" && (
        <header className="territories-header">
          <button
            type="button"
            className="territories-add-button"
            onClick={handleCreate}
          >
            <Plus size={19} />

            {status === "own"
              ? "Añadir territorio conquistado"
              : "Añadir objetivo"}
          </button>
        </header>
      )}

      {/* PESTAÑAS */}

      <div
        className="territories-tabs"
        role="group"
        aria-label="Estado del territorio"
      >
        {tabs.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            className={`territories-tab ${
              status === value ? "territories-tab--active" : ""
            }`}
            onClick={() => handleStatusChange(value)}
          >
            <Icon size={18} />

            {label}

            <span className="territories-tab-count">{counts[value]}</span>
          </button>
        ))}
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
          <EmptyIcon size={34} />

          <strong>No hay territorios que mostrar</strong>

          <p>
            {search || type !== "all" || level !== "all"
              ? "Prueba a modificar los filtros."
              : emptyMessages[status]}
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
          status={editingTerritory?.status ?? status}
          onSave={handleSave}
          onClose={handleCloseForm}
        />
      )}

      {/* ELIMINAR DEFINITIVAMENTE */}

      {deletingTerritory && (
        <ConfirmDialog
          title="Eliminar territorio"
          description="¿Seguro que quieres eliminar definitivamente este territorio? No podrás recuperar sus datos."
          confirmLabel="Eliminar definitivamente"
          onConfirm={handleConfirmDelete}
          onClose={handleCancelDelete}
        >
          <TerritoryRow territory={deletingTerritory} />

          {deletingTerritory.status !== "archived" && (
            <p className="territories-delete-owner">
              {deletingTerritory.allianceTag || "Sin alianza indicada"}
            </p>
          )}
        </ConfirmDialog>
      )}

      {/* ACCIONES OPERATIVAS */}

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
