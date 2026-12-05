import { useEffect, useRef, useState } from "react";

import { Trash2, X } from "lucide-react";

import "./ConfirmDialog.css";

export default function ConfirmDialog({
  title,
  description,
  confirmLabel = "Eliminar",
  onConfirm,
  onClose,
  children,
}) {
  const dialogRef = useRef(null);

  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  async function handleConfirm() {
    if (deleting) return;

    setDeleting(true);
    setError("");

    try {
      await onConfirm();
    } catch (error) {
      console.error("Error al eliminar:", error);

      setError("No se ha podido eliminar el territorio. Inténtalo de nuevo.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
      onCancel={(event) => {
        event.preventDefault();

        if (!deleting) {
          onClose();
        }
      }}
    >
      <div className="confirm-dialog-header">
        <div className="confirm-dialog-icon">
          <Trash2 size={24} />
        </div>

        <div className="confirm-dialog-heading">
          <h2 id="confirm-dialog-title">{title}</h2>

          <p>Esta acción no se puede deshacer.</p>
        </div>

        <button
          type="button"
          className="confirm-dialog-close"
          aria-label="Cerrar confirmación"
          onClick={onClose}
          disabled={deleting}
        >
          <X size={20} />
        </button>
      </div>

      <div className="confirm-dialog-body">
        <p id="confirm-dialog-description">{description}</p>

        {children && <div className="confirm-dialog-preview">{children}</div>}

        {error && (
          <p className="confirm-dialog-error" role="alert">
            {error}
          </p>
        )}
      </div>

      <footer className="confirm-dialog-footer">
        <button
          type="button"
          className="confirm-dialog-cancel"
          onClick={onClose}
          disabled={deleting}
          autoFocus
        >
          Cancelar
        </button>

        <button
          type="button"
          className="confirm-dialog-delete"
          onClick={handleConfirm}
          disabled={deleting}
        >
          <Trash2 size={16} />

          {deleting ? "Eliminando..." : confirmLabel}
        </button>
      </footer>
    </dialog>
  );
}
