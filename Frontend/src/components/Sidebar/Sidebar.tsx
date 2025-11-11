import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

import { 
  FaHome, 
  FaUser, 
  FaBook, 
  FaPlusSquare, 
  FaComments, 
  FaSignOutAlt 
} from 'react-icons/fa';
// --- Fin de imports ---

const Sidebar: React.FC = () => {
  return (
    <aside className="sidebar-container">
      <div className="sidebar-logo">
        BookShare
      </div>
      <nav className="sidebar-nav">
        {/* Añadimos el componente de icono antes del texto */}
        <NavLink to="/home" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
          <FaHome /> 
          <span>Inicio</span>
        </NavLink>
        <NavLink to="/perfil" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
          <FaUser />
          <span>Perfil</span>
        </NavLink>
        <NavLink to="/mis-libros" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
          <FaBook />
          <span>Mis Libros</span>
        </NavLink>
        <NavLink to="/publicar" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
          <FaPlusSquare />
          <span>Publicar Libro</span>
        </NavLink>
        <NavLink to="/chat" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>
          <FaComments />
          <span>Chat</span>
        </NavLink>
      </nav>
      <div className="sidebar-footer">
        <NavLink to="/login" className="logout-button">
          <FaSignOutAlt />
          <span>Cerrar Sesión</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;