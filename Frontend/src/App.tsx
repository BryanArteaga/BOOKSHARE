import React from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './components/MainLayout/MainLayout';
import HomePage from './pages/HomePage/HomePage';
import PerfilPage from './pages/PerfilPage/PerfilPage';
import MisLibrosPage from './pages/MisLibrosPage/MisLibrosPage';
import PublicarLibroPage from './pages/PublicarLibroPage/PublicarLibroPage';
import VerLibroPage from './pages/VerLibroPage/VerLibroPage';
import Login from './pages/Login/Login';
import Registro from './pages/Registro/Registro';
import RecuperarPassword from './pages/RecuperarPassword/RecuperarPassword';
import EstablecerNuevaPassword from './pages/EstablecerNuevaPassword/EstablecerNuevaPassword';
import './App.css';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/recuperar-password" element={<RecuperarPassword />} />
      <Route path="/nueva-password" element={<EstablecerNuevaPassword />} />

      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/perfil" element={<PerfilPage />} />
        <Route path="/mis-libros" element={<MisLibrosPage />} />
        <Route path="/publicar" element={<PublicarLibroPage />} />
        <Route path="/libro/:id" element={<VerLibroPage />} />

      </Route>
    </Routes>
  );
}

export default App;