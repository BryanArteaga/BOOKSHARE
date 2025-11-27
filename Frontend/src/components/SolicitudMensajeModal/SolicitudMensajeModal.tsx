import React from "react";
import Modal from "../Modal/modal";
import "./SolicitudMensajeModal.css";

interface Props {
  open: boolean;
  mensaje: string;
  onMensajeChange: (msg: string) => void;
  onEnviar: () => void;
  onCancel: () => void;
}

const SolicitudMensajeModal: React.FC<Props> = ({
  open,
  mensaje,
  onMensajeChange,
  onEnviar,
  onCancel,
}) => {
  if (!open) return null;
  return (
    <Modal
      title="Solicitar intercambio"
      message={
        <>
          <label className="solicitud-modal-label" htmlFor="mensaje-solicitud">
            Escribe un mensaje opcional para el dueño del libro
          </label>
          <textarea
            id="mensaje-solicitud"
            className="solicitud-modal-textarea"
            value={mensaje}
            onChange={(e) => onMensajeChange(e.target.value)}
            rows={4}
            placeholder="¡Hola! Me gustaría intercambiar este libro..."
          />
        </>
      }
      confirmText="Enviar Solicitud"
      cancelText="Cancelar"
      onConfirm={onEnviar}
      onCancel={onCancel}
    />
  );
};

export default SolicitudMensajeModal;