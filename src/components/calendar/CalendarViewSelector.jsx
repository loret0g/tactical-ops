import { CalendarRange, CalendarDays, CheckCircle2 } from "lucide-react";

const views = [
  {
    id: "week",
    label: "Semanal",
    description: "7 días",
    icon: CalendarRange,
  },
  {
    id: "month",
    label: "Mensual",
    description: "Mes completo",
    icon: CalendarDays,
  },
];

export default function CalendarViewSelector({ view, onChange }) {
  return (
    <div
      className="calendar-view-selector"
      role="group"
      aria-label="Vista del calendario"
    >
      {views.map(({ id, label, description, icon: Icon }) => {
        const isActive = view === id;

        return (
          <button
            key={id}
            type="button"
            className={`calendar-view-option ${
              isActive ? "calendar-view-option--active" : ""
            }`}
            aria-pressed={isActive}
            onClick={() => onChange(id)}
          >
            <div className="calendar-view-icon">
              <Icon size={22} />
            </div>

            <div className="calendar-view-text">
              <strong>{label}</strong>
              <span>{description}</span>
            </div>

            {isActive && (
              <CheckCircle2 className="calendar-view-check" size={17} />
            )}
          </button>
        );
      })}
    </div>
  );
}
