import React from "react";
import "./Modal.css";

interface ModalProps {
  title: string;
  message: string;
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
  return (
    <div className="modal-overlay">
      <div className={`modal ${type}`}>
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
