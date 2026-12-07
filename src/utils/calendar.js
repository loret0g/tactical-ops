import { GAME_CONFIG } from "../config/game";

/* =========================
   FORMATO DE FECHAS
========================= */

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: GAME_CONFIG.timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const hourFormatter = new Intl.DateTimeFormat("es-ES", {
  timeZone: GAME_CONFIG.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function getDateKey(value = new Date()) {
  const parts = dateFormatter.formatToParts(new Date(value));

  const year = parts.find((part) => part.type === "year").value;
  const month = parts.find((part) => part.type === "month").value;
  const day = parts.find((part) => part.type === "day").value;

  return `${year}-${month}-${day}`;
}

export function getTodayKey() {
  return getDateKey();
}

function parseDate(dateKey) {
  return new Date(`${dateKey}T12:00:00Z`);
}

function toDateKey(date) {
  return date.toISOString().slice(0, 10);
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/* =========================
   NAVEGACIÓN ENTRE FECHAS
========================= */

export function addDays(dateKey, amount) {
  const date = parseDate(dateKey);

  date.setUTCDate(date.getUTCDate() + amount);

  return toDateKey(date);
}

export function addMonths(dateKey, amount) {
  const date = parseDate(dateKey);
  const originalDay = date.getUTCDate();

  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + amount);

  const lastDay = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
  ).getUTCDate();

  date.setUTCDate(Math.min(originalDay, lastDay));

  return toDateKey(date);
}

/* =========================
   VISTA SEMANAL
========================= */

export function getWeekStart(dateKey) {
  const date = parseDate(dateKey);
  const dayOfWeek = (date.getUTCDay() + 6) % 7;

  return addDays(dateKey, -dayOfWeek);
}

export function getWeekDays(dateKey) {
  const start = getWeekStart(dateKey);

  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

/* =========================
   VISTA MENSUAL
========================= */

export function getMonthDays(dateKey) {
  const date = parseDate(dateKey);

  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();

  const firstDay = toDateKey(new Date(Date.UTC(year, month, 1, 12)));

  const lastDay = toDateKey(new Date(Date.UTC(year, month + 1, 0, 12)));

  const gridStart = getWeekStart(firstDay);
  const gridEnd = addDays(getWeekStart(lastDay), 6);

  const days = [];
  let current = gridStart;

  while (current <= gridEnd) {
    days.push(current);
    current = addDays(current, 1);
  }

  return days;
}

export function isSameMonth(firstDate, secondDate) {
  return firstDate.slice(0, 7) === secondDate.slice(0, 7);
}

/* =========================
   TEXTOS DEL CALENDARIO
========================= */

export function formatDayLabel(dateKey) {
  return capitalize(
    new Intl.DateTimeFormat("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    }).format(parseDate(dateKey)),
  );
}

export function formatMonthLabel(dateKey) {
  return capitalize(
    new Intl.DateTimeFormat("es-ES", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(parseDate(dateKey)),
  );
}

export function formatWeekLabel(dateKey) {
  const start = getWeekStart(dateKey);
  const end = addDays(start, 6);

  const formatter = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

  const startLabel = formatter.format(parseDate(start));
  const endLabel = formatter.format(parseDate(end));

  return `${startLabel} – ${endLabel}`;
}

/* =========================
   VENCIMIENTOS
========================= */

export function getCalendarEvents(territories, now = Date.now()) {
  return territories
    .filter((territory) => {
      if (territory.status !== "own" && territory.status !== "target") {
        return false;
      }

      const protection = territory.protectionEndsAt;

      if (!protection || protection === "none") {
        return false;
      }

      const end = new Date(protection).getTime();

      return Number.isFinite(end) && end > now;
    })
    .map((territory) => ({
      ...territory,
      dateKey: getDateKey(territory.protectionEndsAt),
      hour: hourFormatter.format(new Date(territory.protectionEndsAt)),
    }))
    .sort(
      (a, b) =>
        new Date(a.protectionEndsAt) - new Date(b.protectionEndsAt) ||
        b.level - a.level,
    );
}

/* =========================
   AGRUPACIÓN POR DÍA
========================= */

export function groupEventsByDay(events) {
  const groups = {};

  events.forEach((event) => {
    if (!groups[event.dateKey]) {
      groups[event.dateKey] = [];
    }

    groups[event.dateKey].push(event);
  });

  return groups;
}

/* =========================
   AGRUPACIÓN POR HORA
========================= */

export function groupEventsByHour(events) {
  const groups = new Map();

  events.forEach((event) => {
    if (event.status !== "own" && event.status !== "target") {
      return;
    }

    if (!groups.has(event.hour)) {
      groups.set(event.hour, {
        hour: event.hour,
        defenses: [],
        targets: [],
      });
    }

    const group = groups.get(event.hour);

    if (event.status === "own") {
      group.defenses.push(event);
    } else if (event.status === "target") {
      group.targets.push(event);
    }
  });

  return Array.from(groups.values()).sort((a, b) =>
    a.hour.localeCompare(b.hour),
  );
}

/* =========================
   RESUMEN DE OPERACIONES
========================= */

export function getEventCounts(events) {
  const defenses = events.filter((event) => event.status === "own").length;

  const targets = events.filter((event) => event.status === "target").length;

  return {
    defenses,
    targets,
    total: defenses + targets,
  };
}
