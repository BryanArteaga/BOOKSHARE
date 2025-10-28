import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar/Sidebar';
import './MainLayout.css';

const MainLayout: React.FC = () => {
  return (
    <div className="main-layout">
      {/* 1. El Sidebar fijo a la izquierda */}
      <Sidebar />

      {/* 2. El contenedor para el contenido de la página 
         (Aquí se renderizará HomePage, PerfilPage, etc.)
      */}
      <main className="main-content-area">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;