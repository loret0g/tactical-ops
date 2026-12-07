import { supabase } from "./supabase";

/* =========================
   CONVERSIÓN DE DATOS
========================= */

export function fromDatabase(row) {
  return {
    id: row.id,
    type: row.type,
    level: row.level,
    server: row.server,
    x: row.x,
    y: row.y,
    status: row.status,
    allianceTag: row.alliance_tag,

    protectionEndsAt: !row.protection_known
      ? null
      : (row.protection_ends_at ?? "none"),

    adjacentAlliances: row.adjacent_alliances ?? [],
  };
}

export function toDatabase(territory) {
  return {
    id: String(territory.id),
    type: territory.type,
    level: territory.level,
    server: territory.server,
    x: territory.x,
    y: territory.y,
    status: territory.status,
    alliance_tag: territory.allianceTag ?? "",

    protection_ends_at:
      territory.protectionEndsAt === "none"
        ? null
        : (territory.protectionEndsAt ?? null),

    protection_known: territory.protectionEndsAt != null,

    adjacent_alliances: territory.adjacentAlliances ?? [],
  };
}

/* =========================
   CONSULTAR TERRITORIOS
========================= */

export async function fetchTerritories() {
  const { data, error } = await supabase.from("territories").select("*");

  if (error) throw error;

  return data.map(fromDatabase);
}

/* =========================
   AÑADIR TERRITORIO
========================= */

export async function createTerritory(territory) {
  const { data, error } = await supabase
    .from("territories")
    .insert(toDatabase(territory))
    .select()
    .single();

  if (error) throw error;

  return fromDatabase(data);
}

/* =========================
   ACTUALIZAR TERRITORIO
========================= */

export async function updateTerritory(id, changes) {
  const databaseChanges = {};

  const fieldMap = {
    type: "type",
    level: "level",
    server: "server",
    x: "x",
    y: "y",
    status: "status",
    allianceTag: "alliance_tag",
    adjacentAlliances: "adjacent_alliances",
  };

  Object.entries(fieldMap).forEach(([localField, databaseField]) => {
    if (Object.hasOwn(changes, localField)) {
      databaseChanges[databaseField] = changes[localField];
    }
  });

  if (Object.hasOwn(changes, "protectionEndsAt")) {
    databaseChanges.protection_ends_at =
      changes.protectionEndsAt === "none"
        ? null
        : (changes.protectionEndsAt ?? null);

    databaseChanges.protection_known = changes.protectionEndsAt != null;
  }

  const { data, error } = await supabase
    .from("territories")
    .update(databaseChanges)
    .eq("id", String(id))
    .select()
    .single();

  if (error) throw error;

  return fromDatabase(data);
}

/* =========================
   ELIMINAR TERRITORIO
========================= */

export async function deleteTerritory(id) {
  const { data, error } = await supabase
    .from("territories")
    .delete()
    .eq("id", String(id))
    .select("id")
    .single();

  if (error) throw error;

  return data.id;
}
