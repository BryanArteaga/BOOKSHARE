import React from "react";
import { useNavigate } from "react-router-dom";
import "./Sidebar.css";
import {
  FaHome,
  FaUser,
  FaBook,
  FaPlusSquare,
  FaComments,
  FaClipboardList,
  FaExchangeAlt,
} from "react-icons/fa";
import { useUnsavedChangesStore } from "../../store/useUnsavedChangesStore";
import Modal from "../Modal/modal";

const Sidebar: React.FC = () => {
  const navigate = useNavigate();

  const hasChanges = useUnsavedChangesStore((s) => s.hasChanges);
  const setPendingNavigation = useUnsavedChangesStore(
    (s) => s.setPendingNavigation
  );
  const resetStore = useUnsavedChangesStore((s) => s.reset);

  const [showBlockModal, setShowBlockModal] = React.useState(false);

  const handleClick = (path: string) => {
    if (!hasChanges) {
      resetStore();
      navigate(path, { replace: true });
      return;
    }

    setPendingNavigation(path);
    setShowBlockModal(true);
  };

  const confirmLeave = () => {
    const path = useUnsavedChangesStore.getState().pendingNavigation;
    resetStore();
    setShowBlockModal(false);
    navigate(path || "/home", { replace: true });
  };

  const cancelLeave = () => {
    useUnsavedChangesStore.setState({ pendingNavigation: null });
    setShowBlockModal(false);
  };

  return (
    <aside className="sidebar-container">
      <div className="sidebar-logo">BookShare</div>

      <nav className="sidebar-nav">
        <div className="nav-link" onClick={() => handleClick("/home")}>
          <FaHome />
          <span>Inicio</span>
        </div>

        <div className="nav-link" onClick={() => handleClick("/perfil")}>
          <FaUser />
          <span>Perfil</span>
        </div>

        <div className="nav-link" onClick={() => handleClick("/mis-libros")}>
          <FaBook />
          <span>Mis Libros</span>
        </div>

        <div className="nav-link" onClick={() => handleClick("/publicar")}>
          <FaPlusSquare />
          <span>Publicar Libro</span>
        </div>

        <div className="nav-link" onClick={() => handleClick("/chat")}>
          <FaComments />
          <span>Chat</span>
        </div>
        <div className="nav-link" onClick={() => handleClick("/solicitudes")}>
          <FaClipboardList />
          <span>Solicitudes</span>
        </div>
        <div className="nav-link" onClick={() => handleClick("/mis-intercambios")}>
          <FaExchangeAlt />
          <span>Mis Intercambios</span>
        </div>        
      </nav>

      {showBlockModal && (
        <Modal
          title="Cambios sin guardar"
          message="Has realizado cambios. ¿Deseas salir sin guardar?"
          confirmText="Descartar"
          cancelText="Cancelar"
          onConfirm={confirmLeave}
          onCancel={cancelLeave}
        />
      )}
    </aside>
  );
};

export default Sidebar;
