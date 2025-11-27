import React from "react";
import "./modal.css";

interface ModalProps {
  title: string;
  message: React.ReactNode;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  type?: "default" | "success"; 
}

const Modal: React.FC<ModalProps> = ({
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "Aceptar",
  cancelText = "Cancelar",
  type = "default"
}) => {
  const handleOverlayClick = () => {
    if (onCancel)onCancel();
  };

  const stopPropagation = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className={`modal ${type}` } onClick={stopPropagation}>
        <h2>{title}</h2>
        <p>{message}</p>

        {(onConfirm || onCancel) && (
          <div className="modal-buttons">
            {onCancel && (
              <button className="cancel-btn" onClick={onCancel}>
                {cancelText}
              </button>
            )}
            {onConfirm && (
              <button className="confirm-btn" onClick={onConfirm}>
                {confirmText}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
