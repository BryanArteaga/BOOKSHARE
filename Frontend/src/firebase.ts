import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage, type MessagePayload } from "firebase/messaging";

export type { MessagePayload } from "firebase/messaging";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Hacer el config disponible globalmente para el SW
declare global {
  interface Window {
    FIREBASE_CONFIG: typeof firebaseConfig;
  }
}
globalThis.window.FIREBASE_CONFIG = firebaseConfig;

// Pass Firebase config to Service Worker
if (globalThis.navigator?.serviceWorker?.controller) {
  globalThis.navigator.serviceWorker.controller.postMessage({
    type: 'FIREBASE_CONFIG',
    config: firebaseConfig
  });
}

globalThis.navigator?.serviceWorker?.addEventListener('controllerchange', () => {
  if (globalThis.navigator.serviceWorker.controller) {
    globalThis.navigator.serviceWorker.controller.postMessage({
      type: 'FIREBASE_CONFIG',
      config: firebaseConfig
    });
  }
});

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