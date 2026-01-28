import React, { useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../Sidebar/Sidebar";
import "./MainLayout.css";
import { getFCMToken, onMessageListener } from "../../firebase";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const MainLayout: React.FC = () => {
  useEffect(() => {
    async function initFCM() {
      const token = await getFCMToken();
      if (token) {
        const storedUser = localStorage.getItem("user");
        const storedToken = localStorage.getItem("token");

        if (storedUser && storedToken) {
          const user = JSON.parse(storedUser);
          const userId = user.id_usuario ?? user.id;

          if (userId) {
            try {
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

              if (!response.ok) {
                console.error(
                  "Error en backend al guardar token:",
                  await response.text()
                );
              } else {
                console.log("Token FCM enviado al backend.");
              }
            } catch (err) {
              console.error("Error enviando token FCM al backend:", err);
            }
          }
        }
      } else {
        console.warn("No se pudo generar el token FCM");
      }

      onMessageListener((payload) => {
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
      });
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