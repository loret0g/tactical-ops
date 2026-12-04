import {
  getProtectionStatus,
  formatRemainingTime,
} from "../../utils/protection";

import "./Countdown.css";

export default function Countdown({ protectionEndsAt, now }) {
  const status = getProtectionStatus(protectionEndsAt, now);

  return (
    <span className={`countdown countdown--${status}`}>
      {formatRemainingTime(protectionEndsAt, now)}
    </span>
  );
}
