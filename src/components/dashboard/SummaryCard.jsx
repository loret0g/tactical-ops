import { Landmark, Castle } from "lucide-react";

function TerritoryCapacity({ label, icon: Icon, count, limit }) {
  const hasLimit = limit != null && limit > 0;
  const isFull = hasLimit && count >= limit;

  const percentage = hasLimit ? Math.min((count / limit) * 100, 100) : 0;

  return (
    <div className="summary-capacity">
      <div className="summary-detail">
        <Icon size={18} />
        <span>{label}</span>

        <strong
          className={
            hasLimit ? (isFull ? "capacity-full" : "capacity-available") : ""
          }
        >
          {count}
          {hasLimit && `/${limit}`}
        </strong>
      </div>

      {hasLimit && (
        <div
          className="capacity-track"
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={limit}
          aria-valuenow={Math.min(count, limit)}
        >
          <div
            className={`capacity-fill ${isFull ? "capacity-fill--full" : ""}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      )}
    </div>
  );
}

export default function SummaryCard({
  title,
  icon: Icon,
  territories,
  variant,
  limits,
}) {
  const banks = territories.filter(
    (territory) => territory.type === "bank",
  ).length;

  const cities = territories.filter(
    (territory) => territory.type === "city",
  ).length;

  return (
    <article className={`summary-card summary-card--${variant}`}>
      <div className="summary-card-header">
        <div className="summary-icon">
          <Icon size={26} />
        </div>

        <h2>{title}</h2>
      </div>

      <strong className="summary-total">{territories.length}</strong>

      <div className="summary-breakdown">
        <TerritoryCapacity
          label="Bancos"
          icon={Landmark}
          count={banks}
          limit={limits?.bank}
        />

        <TerritoryCapacity
          label="Ciudades"
          icon={Castle}
          count={cities}
          limit={limits?.city}
        />
      </div>
    </article>
  );
}
