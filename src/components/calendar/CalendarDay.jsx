import { formatDayLabel, getEventCounts } from "../../utils/calendar";

export default function CalendarDay({
  date,
  events = [],
  isSelected,
  isToday,
  isOutsideMonth,
  onSelect,
}) {
  const { defenses, targets } = getEventCounts(events);

  const dayNumber = Number(date.slice(-2));

  const className = [
    "calendar-day",
    isSelected && "calendar-day--selected",
    isToday && "calendar-day--today",
    isOutsideMonth && "calendar-day--outside",
  ]
    .filter(Boolean)
    .join(" ");

  const accessibleLabel = [
    formatDayLabel(date),
    isToday ? "Hoy" : "",
    `${defenses} defensas`,
    `${targets} objetivos`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <button
      type="button"
      className={className}
      onClick={() => onSelect(date)}
      aria-label={accessibleLabel}
      aria-pressed={isSelected}
      aria-current={isToday ? "date" : undefined}
    >
      <span className="calendar-day-number">{dayNumber}</span>

      <div className="calendar-day-events">
        {defenses > 0 && (
          <span className="calendar-day-count calendar-day-count--defense">
            {defenses}
          </span>
        )}

        {targets > 0 && (
          <span className="calendar-day-count calendar-day-count--target">
            {targets}
          </span>
        )}
      </div>

      <span className="calendar-day-indicator" aria-hidden="true" />
    </button>
  );
}
