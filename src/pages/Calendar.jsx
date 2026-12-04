import { useState } from "react";
import { Shield, Crosshair } from "lucide-react";

import CalendarViewSelector from "../components/calendar/CalendarViewSelector";
import CalendarNavigation from "../components/calendar/CalendarNavigation";
import CalendarGrid from "../components/calendar/CalendarGrid";
import DayAgenda from "../components/calendar/DayAgenda";

import useGame from "../hooks/useGame";
import useClock from "../hooks/useClock";

import {
  getDateKey,
  getTodayKey,
  addDays,
  addMonths,
  getWeekDays,
  isSameMonth,
  getCalendarEvents,
  groupEventsByDay,
  getEventCounts,
} from "../utils/calendar";

import "./Calendar.css";

export default function Calendar() {
  const { territories } = useGame();
  const now = useClock();

  const today = getDateKey(now);

  const [view, setView] = useState("week");

  const [selectedDate, setSelectedDate] = useState(getTodayKey);

  const [currentDate, setCurrentDate] = useState(getTodayKey);

  /* =========================
     EVENTOS
  ========================= */

  const events = getCalendarEvents(territories, now);

  const eventsByDay = groupEventsByDay(events);

  const selectedEvents = eventsByDay[selectedDate] ?? [];

  /* =========================
     RESUMEN DEL PERÍODO
  ========================= */

  const weekDays = getWeekDays(currentDate);

  const visibleEvents = events.filter((event) => {
    if (view === "week") {
      return weekDays.includes(event.dateKey);
    }

    return isSameMonth(event.dateKey, currentDate);
  });

  const { defenses, targets } = getEventCounts(visibleEvents);

  /* =========================
     CAMBIO DE VISTA
  ========================= */

  function handleViewChange(nextView) {
    setView(nextView);
    setCurrentDate(selectedDate);
  }

  /* =========================
     NAVEGACIÓN
  ========================= */

  function navigate(amount) {
    const nextDate =
      view === "week"
        ? addDays(currentDate, amount * 7)
        : addMonths(currentDate, amount);

    setCurrentDate(nextDate);
    setSelectedDate(nextDate);
  }

  function handleToday() {
    const date = getTodayKey();

    setCurrentDate(date);
    setSelectedDate(date);
  }

  function handleSelectDate(date) {
    setSelectedDate(date);
    setCurrentDate(date);
  }

  /* =========================
     INTERFAZ
  ========================= */

  return (
    <section className="calendar-page" aria-label="Calendario de operaciones">
      <CalendarViewSelector view={view} onChange={handleViewChange} />

      <div className="calendar-panel">
        <CalendarNavigation
          view={view}
          date={currentDate}
          onPrevious={() => navigate(-1)}
          onNext={() => navigate(1)}
          onToday={handleToday}
        />

        <CalendarGrid
          view={view}
          date={currentDate}
          selectedDate={selectedDate}
          today={today}
          eventsByDay={eventsByDay}
          onSelectDate={handleSelectDate}
        />

        <div className="calendar-summary">
          <div className="calendar-summary-defense">
            <Shield size={16} />

            <span>
              <strong>{defenses}</strong>{" "}
              {defenses === 1 ? "defensa" : "defensas"}
            </span>
          </div>

          <div className="calendar-summary-target">
            <Crosshair size={16} />

            <span>
              <strong>{targets}</strong>{" "}
              {targets === 1 ? "objetivo" : "objetivos"}
            </span>
          </div>
        </div>
      </div>

      <DayAgenda date={selectedDate} events={selectedEvents} />
    </section>
  );
}
