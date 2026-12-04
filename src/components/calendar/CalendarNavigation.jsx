import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  formatWeekLabel,
  formatMonthLabel,
  getWeekStart,
  addDays,
} from "../../utils/calendar";

export default function CalendarNavigation({
  view,
  date,
  onPrevious,
  onNext,
  onToday,
}) {
  const isWeek = view === "week";

  const periodLabel = isWeek ? formatWeekLabel(date) : formatMonthLabel(date);

  const weekStart = getWeekStart(date);
  const weekEnd = addDays(weekStart, 6);

  const startYear = weekStart.slice(0, 4);
  const endYear = weekEnd.slice(0, 4);

  const yearLabel =
    startYear === endYear ? startYear : `${startYear} – ${endYear}`;

  return (
    <div className="calendar-navigation">
      <button
        type="button"
        className="calendar-navigation-button"
        onClick={onPrevious}
        aria-label={isWeek ? "Semana anterior" : "Mes anterior"}
      >
        <ChevronLeft size={20} />
      </button>

      <div className="calendar-period" aria-live="polite">
        <strong>{periodLabel}</strong>

        {isWeek && <span>{yearLabel}</span>}
      </div>

      <button
        type="button"
        className="calendar-navigation-button"
        onClick={onNext}
        aria-label={isWeek ? "Semana siguiente" : "Mes siguiente"}
      >
        <ChevronRight size={20} />
      </button>

      <button type="button" className="calendar-today-button" onClick={onToday}>
        Hoy
      </button>
    </div>
  );
}
