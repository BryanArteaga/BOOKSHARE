import { Routes, Route } from "react-router-dom";
import Presentacion from "./pages/Presentacion/Presentacion";
import MainLayout from "./components/MainLayout/MainLayout";
import HomePage from "./pages/HomePage/HomePage";
import PerfilPage from "./pages/PerfilPage/PerfilPage";
import MisLibrosPage from "./pages/MisLibrosPage/MisLibrosPage";
import EditarLibro from "./pages/EditarLibro/EditarLibro";
import PublicarLibroPage from "./pages/PublicarLibroPage/PublicarLibroPage";
import VerLibroPage from "./pages/VerLibroPage/VerLibroPage";
import ComentariosPage from "./pages/ComentariosPage/ComentariosPage";
import ChatListPage from "./pages/Chats/Listadechats";
import ChatRoomPage from "./pages/Chats/Chatindividual"; 
import Login from "./pages/Login/Login";
import Registro from "./pages/Registro/Registro";
import RecuperarPassword from "./pages/RecuperarPassword/RecuperarPassword";
import EstablecerNuevaPassword from "./pages/EstablecerNuevaPassword/EstablecerNuevaPassword";
import SolicitudesPage from "./pages/SolicitudesPage/SolicitudesPage";
import MisIntercambiosPage from "./pages/MisIntercambios/MisIntercambiosPage"; 
import PerfilUsuarioPage from "./pages/PerfilUsuario/PerfilUsuarioPage";
import "./App.css";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/recuperar-password" element={<RecuperarPassword />} />
      <Route path="/nueva-password" element={<EstablecerNuevaPassword />} />

      <Route path="/" element={<Presentacion/>} />

      <Route element={<MainLayout />}>
        <Route path="/home" element={<HomePage />} />
        <Route path="/perfil" element={<PerfilPage />} />
        <Route path="/perfil/:userId" element={<PerfilUsuarioPage />} />
        <Route path="/mis-libros" element={<MisLibrosPage />} />
        <Route path="/editar-libro/:id" element={<EditarLibro />} />
        <Route path="/publicar" element={<PublicarLibroPage />} />
        <Route path="/libro/:id" element={<VerLibroPage />} />
        <Route path="/libro/:id/comentarios" element={<ComentariosPage />} />
        <Route path="/chat" element={<ChatListPage />} />
        <Route path="/chat/:id" element={<ChatRoomPage />} />
        <Route path="/solicitudes" element={<SolicitudesPage />} />
        <Route path="/mis-intercambios" element={<MisIntercambiosPage />} />        
      </Route>
    </Routes>
  );
}

export default App;
// test deploy
