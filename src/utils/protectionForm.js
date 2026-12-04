import { getProtectionStatus, toDateTimeLocal } from "./protection";

// =========================
// ESTADO INICIAL
// =========================

export function getInitialProtection(protectionEndsAt = null) {
  const status = getProtectionStatus(protectionEndsAt);

  const hasProtection = status === "protected" || status === "expiring";

  const localDateTime = hasProtection ? toDateTimeLocal(protectionEndsAt) : "";

  return {
    protectionMode: hasProtection ? "date" : status === "expired" ? "none" : "",

    protectionDate: localDateTime.slice(0, 10),

    protectionHour: localDateTime.slice(11, 16),
  };
}

// =========================
// NUEVA PROTECCIÓN
// =========================

export function getEmptyProtection(defaultMode = "date") {
  return {
    protectionMode: defaultMode,
    protectionDate: "",
    protectionHour: "",
  };
}

// =========================
// CALCULAR VENCIMIENTO
// =========================

export function getProtectionEnd(form, originalProtectionEndsAt = null) {
  if (form.protectionMode === "none") {
    return "none";
  }

  if (
    form.protectionMode !== "date" ||
    !form.protectionDate ||
    !form.protectionHour
  ) {
    return null;
  }

  // Conservar la precisión de una fecha existente
  // si el usuario no la ha modificado.

  if (originalProtectionEndsAt && originalProtectionEndsAt !== "none") {
    const originalLocal = toDateTimeLocal(originalProtectionEndsAt);

    const unchangedDate =
      form.protectionDate === originalLocal.slice(0, 10) &&
      form.protectionHour === originalLocal.slice(11, 16);

    if (unchangedDate) {
      return originalProtectionEndsAt;
    }
  }

  const date = new Date(`${form.protectionDate}T${form.protectionHour}:00`);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  if (
    toDateTimeLocal(date).slice(0, 16) !==
    `${form.protectionDate}T${form.protectionHour}`
  ) {
    return null;
  }

  return date.toISOString();
}

// =========================
// VALIDACIÓN
// =========================

export function canSaveProtection(
  form,
  originalProtectionEndsAt = null,
  now = Date.now(),
) {
  if (form.protectionMode === "none") {
    return true;
  }

  if (form.protectionMode !== "date") {
    return false;
  }

  const end = getProtectionEnd(form, originalProtectionEndsAt);

  if (!end || end === "none") {
    return false;
  }

  if (end === originalProtectionEndsAt) {
    return true;
  }

  return new Date(end).getTime() > now;
}
