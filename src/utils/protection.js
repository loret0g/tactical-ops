import { GAME_CONFIG } from "../config/game";

export function getProtectionStatus(protectionEndsAt, now = Date.now()) {
  if (protectionEndsAt === "none") {
    return "expired";
  }

  if (!protectionEndsAt) {
    return "unknown";
  }

  const end = new Date(protectionEndsAt).getTime();

  if (!Number.isFinite(end)) {
    return "unknown";
  }

  const remaining = end - now;

  if (remaining <= 0) {
    return "expired";
  }

  if (remaining <= 24 * 60 * 60 * 1000) {
    return "expiring";
  }

  return "protected";
}

export function getRemainingTime(protectionEndsAt, now = Date.now()) {
  if (protectionEndsAt === "none") {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  if (!protectionEndsAt) {
    return null;
  }

  const end = new Date(protectionEndsAt).getTime();

  if (!Number.isFinite(end)) {
    return null;
  }

  const totalSeconds = Math.max(0, Math.ceil((end - now) / 1000));

  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function formatRemainingTime(protectionEndsAt, now = Date.now()) {
  const remaining = getRemainingTime(protectionEndsAt, now);

  if (!remaining) {
    return "Sin registrar";
  }

  const { days, hours, minutes, seconds } = remaining;

  if (days === 0 && hours === 0 && minutes === 0 && seconds === 0) {
    return "Sin protección";
  }

  const parts = [];

  if (days > 0) {
    parts.push(`${days}d`);
  }

  if (days > 0 || hours > 0) {
    parts.push(`${hours}h`);
  }

  parts.push(`${String(minutes).padStart(2, "0")}m`);
  parts.push(`${String(seconds).padStart(2, "0")}s`);

  return parts.join(" ");
}

export function formatProtectionDate(protectionEndsAt) {
  if (protectionEndsAt === "none") {
    return "Sin protección";
  }

  if (!protectionEndsAt) {
    return "Sin registrar";
  }

  const date = new Date(protectionEndsAt);

  if (Number.isNaN(date.getTime())) {
    return "Sin registrar";
  }

  return new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: GAME_CONFIG.timeZone,
  }).format(date);
}

export function formatProtectionHour(protectionEndsAt) {
  if (!protectionEndsAt || protectionEndsAt === "none") {
    return "—";
  }

  const date = new Date(protectionEndsAt);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: GAME_CONFIG.timeZone,
  }).format(date);
}

export function groupTerritoriesByProtection(territories, now = Date.now()) {
  const groups = new Map();
  const expired = [];
  const unknown = [];

  territories.forEach((territory) => {
    const status = getProtectionStatus(territory.protectionEndsAt, now);

    if (status === "unknown") {
      unknown.push(territory);
      return;
    }

    if (status === "expired") {
      expired.push(territory);
      return;
    }

    const key = new Date(territory.protectionEndsAt).toISOString();

    if (!groups.has(key)) {
      groups.set(key, []);
    }

    groups.get(key).push(territory);
  });

  const upcoming = Array.from(groups, ([protectionEndsAt, territories]) => ({
    protectionEndsAt,
    territories,
  })).sort(
    (a, b) => new Date(a.protectionEndsAt) - new Date(b.protectionEndsAt),
  );

  return { upcoming, expired, unknown };
}

export function toDateTimeLocal(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const pad = (number) => String(number).padStart(2, "0");

  return (
    `${date.getFullYear()}-` +
    `${pad(date.getMonth() + 1)}-` +
    `${pad(date.getDate())}T` +
    `${pad(date.getHours())}:` +
    `${pad(date.getMinutes())}:` +
    `${pad(date.getSeconds())}`
  );
}
