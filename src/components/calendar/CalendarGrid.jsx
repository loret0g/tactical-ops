import CalendarDay from "./CalendarDay";

import { getWeekDays, getMonthDays, isSameMonth } from "../../utils/calendar";

const weekdays = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export default function CalendarGrid({
  view,
  date,
  selectedDate,
  today,
  eventsByDay,
  onSelectDate,
}) {
  const isWeek = view === "week";

  const days = isWeek ? getWeekDays(date) : getMonthDays(date);

  return (
    <div className={`calendar-grid calendar-grid--${view}`}>
      {weekdays.map((day) => (
        <span key={day} className="calendar-weekday">
          {day}
        </span>
      ))}

      {days.map((day) => (
        <CalendarDay
          key={day}
          date={day}
          events={eventsByDay[day] ?? []}
          isSelected={day === selectedDate}
          isToday={day === today}
          isOutsideMonth={!isWeek && !isSameMonth(day, date)}
          onSelect={onSelectDate}
        />
      ))}
    </div>
  );
}
