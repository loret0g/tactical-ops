import Countdown from "../common/Countdown";
import TerritoryRow from "../common/TerritoryRow";

import {
  formatProtectionDate,
  formatProtectionHour,
  getProtectionStatus,
} from "../../utils/protection";

export default function ProtectionGroup({
  protectionEndsAt,
  territories,
  now,
}) {
  const status = getProtectionStatus(protectionEndsAt, now);

  return (
    <article className={`protection-group protection-group--${status}`}>
      <div className="protection-group-header">
        <div className="protection-group-date">
          <span>{formatProtectionDate(protectionEndsAt)}</span>

          <strong>{formatProtectionHour(protectionEndsAt)}</strong>
        </div>

        <div className="protection-group-timer">
          <Countdown protectionEndsAt={protectionEndsAt} now={now} />

          <span>
            {territories.length}{" "}
            {territories.length === 1 ? "territorio" : "territorios"}
          </span>
        </div>
      </div>

      <div className="protection-group-territories">
        {territories.map((territory) => (
          <TerritoryRow key={territory.id} territory={territory} />
        ))}
      </div>
    </article>
  );
}
