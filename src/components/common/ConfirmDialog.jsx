import { useEffect, useRef } from "react";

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

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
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
        >
          <X size={20} />
        </button>
      </div>

      <div className="confirm-dialog-body">
        <p id="confirm-dialog-description">{description}</p>

        {children && <div className="confirm-dialog-preview">{children}</div>}
      </div>

      <footer className="confirm-dialog-footer">
        <button
          type="button"
          className="confirm-dialog-cancel"
          onClick={onClose}
          autoFocus
        >
          Cancelar
        </button>

        <button
          type="button"
          className="confirm-dialog-delete"
          onClick={onConfirm}
        >
          <Trash2 size={16} />
          {confirmLabel}
        </button>
      </footer>
    </dialog>
  );
}
