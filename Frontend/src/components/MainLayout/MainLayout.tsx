import React, { useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../Sidebar/Sidebar";
import "./MainLayout.css";
import { getFCMToken, onMessageListener, type MessagePayload } from "../../firebase";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

async function registerFCMToken(userId: string, token: string, storedToken: string) {
  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/api/notificaciones/${userId}/fcm`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${storedToken}`,
      },
      body: JSON.stringify({ token }),
    }
  );

  if (response.ok) {
    console.log("Token FCM enviado al backend.");
  } else {
    console.error(
      "Error en backend al guardar token:",
      await response.text()
    );
  }
}

function handleNotification(payload: MessagePayload) {
  // Sonido
  const audio = new Audio("/sounds/notification-sound.mp3");
  audio.play().catch(() => {
    console.warn("El navegador bloqueó el sonido");
  });

  // Toast
  const title = payload.notification?.title || "Notificación";
  const body = payload.notification?.body || "";
  toast.info(`${title}: ${body}`, {
    position: "bottom-right",
    autoClose: 5000,
  });
}

const MainLayout: React.FC = () => {
  useEffect(() => {
    async function initFCM() {
      const token = await getFCMToken();
      if (!token) {
        console.warn("No se pudo generar el token FCM");
        return;
      }

      const storedUser = localStorage.getItem("user");
      const storedToken = localStorage.getItem("token");

      if (!storedUser || !storedToken) {
        return;
      }

      const user = JSON.parse(storedUser);
      const userId = user.id_usuario ?? user.id;

      if (!userId) {
        return;
      }

      try {
        await registerFCMToken(userId, token, storedToken);
      } catch (err) {
        console.error("Error enviando token FCM al backend:", err);
      }

      onMessageListener(handleNotification);
    }

    initFCM();
  }, []);

  return (
    <div className="main-layout">
      <Sidebar />
      <main className="main-content-area">
        <Outlet />
        <ToastContainer />
      </main>
    </div>
  );
};

export default MainLayout;