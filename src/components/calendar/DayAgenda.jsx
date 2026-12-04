import { Clock, CalendarCheck } from "lucide-react";
import OperationGroup from "./OperationGroup";

import { formatDayLabel, groupEventsByHour } from "../../utils/calendar";

export default function DayAgenda({ date, events = [] }) {
  const groups = groupEventsByHour(events);

  return (
    <section className="day-agenda">
      <div className="day-agenda-header">
        <h2>{formatDayLabel(date)}</h2>

        <span>
          {events.length} {events.length === 1 ? "territorio" : "territorios"}
        </span>
      </div>

      {groups.length === 0 ? (
        <div className="day-agenda-empty">
          <CalendarCheck size={30} />

          <strong>Sin vencimientos previstos</strong>

          <p>No hay protecciones que finalicen este día.</p>
        </div>
      ) : (
        <div className="day-agenda-groups">
          {groups.map((group) => (
            <div key={group.hour} className="day-agenda-hour-group">
              <div className="day-agenda-hour">
                <Clock size={17} />

                <strong>{group.hour}</strong>

                <div className="day-agenda-hour-line" />
              </div>

              <OperationGroup territories={group.defenses} type="defense" />

              <OperationGroup territories={group.targets} type="target" />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
