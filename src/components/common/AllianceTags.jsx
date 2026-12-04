import "./AllianceTags.css";

export default function AllianceTags({ tags = [], onRemove }) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <div className="alliance-tags">
      {tags.map((tag) => (
        <span className="alliance-tag" key={tag}>
          {tag}

          {onRemove && (
            <button
              type="button"
              className="alliance-tag-remove"
              aria-label={`Eliminar ${tag}`}
              onClick={() => onRemove(tag)}
            >
              ×
            </button>
          )}
        </span>
      ))}
    </div>
  );
}
