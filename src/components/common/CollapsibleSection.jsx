import { useEffect, useId, useState } from "react";

import { ChevronDown } from "lucide-react";

import "./CollapsibleSection.css";

export default function CollapsibleSection({
  id,
  title,
  icon: Icon,
  count,
  subtitle,
  variant = "default",
  defaultOpen = true,
  children,
}) {
  const contentId = useId();

  const storageKey = `tacticalops:section:${id}`;

  const [isOpen, setIsOpen] = useState(() => {
    try {
      const stored = localStorage.getItem(storageKey);

      return stored === null ? defaultOpen : stored === "true";
    } catch {
      return defaultOpen;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, String(isOpen));
    } catch {
      // El desplegable seguirá funcionando sin almacenamiento.
    }
  }, [isOpen, storageKey]);

  const description =
    subtitle ?? `${count} ${count === 1 ? "territorio" : "territorios"}`;

  return (
    <section
      id={id}
      className={`collapsible-section collapsible-section--${variant} ${
        isOpen ? "collapsible-section--open" : ""
      }`}
    >
      <h2 className="collapsible-heading">
        <button
          type="button"
          className="collapsible-header"
          aria-expanded={isOpen}
          aria-controls={contentId}
          onClick={() => setIsOpen((previous) => !previous)}
        >
          <div className="collapsible-icon">
            <Icon size={22} />
          </div>

          <div className="collapsible-heading-text">
            <span className="collapsible-title">{title}</span>

            <span className="collapsible-subtitle">{description}</span>
          </div>

          <ChevronDown size={20} className="collapsible-chevron" />
        </button>
      </h2>

      <div id={contentId} className="collapsible-content" hidden={!isOpen}>
        {children}
      </div>
    </section>
  );
}
