import { initializeApp } from "firebase/app";
import {
  getMessaging,
  getToken,
  onMessage,
  type MessagePayload,
} from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyC7nwSAcifGLq8_yM9JWieEvmtnV-INHik",
  authDomain: "bookshare-4b131.firebaseapp.com",
  projectId: "bookshare-4b131",
  storageBucket: "bookshare-4b131.firebasestorage.app",
  messagingSenderId: "348456690576",
  appId: "1:348456690576:web:9879207f289664dd4b0915",
  measurementId: "G-TZ06CFFDH9",
};

const app = initializeApp(firebaseConfig);
export const messaging = getMessaging(app);

export const getFCMToken = async () => {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return null;

  try {
    const registration = await navigator.serviceWorker.ready;

    const token = await getToken(messaging, {
      vapidKey: 
        "BNpOa9Mhfh8bV09B4q4VMjHgI2baVLnU6nhHR1YTua4N0OOiUHTnqLR8oRwVrwgMohQM4AiETESC3a4Z25thVAY",
      serviceWorkerRegistration: registration
    });

    return token;

  } catch (error) {
    console.error("Error al obtener token:", error);
    return null;
  }
};
export const onMessageListener = (
  callback: (payload: MessagePayload) => void
) => {
  onMessage(messaging, callback);
};
