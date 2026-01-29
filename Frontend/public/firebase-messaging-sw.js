importScripts(
  "https://www.gstatic.com/firebasejs/9.6.10/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/9.6.10/firebase-messaging-compat.js"
);

// Firebase config is passed from the main app via postMessage
let FIREBASE_CONFIG = null;

// Listen for messages from main thread
globalThis.addEventListener('message', (event) => {
  if (event.data.type === 'FIREBASE_CONFIG') {
    FIREBASE_CONFIG = event.data.config;
    if (FIREBASE_CONFIG) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
  }
});

// Initialize Firebase if config is already available (shouldn't happen but just in case)
if (typeof FIREBASE_CONFIG !== 'undefined' && FIREBASE_CONFIG !== null) {
  firebase.initializeApp(FIREBASE_CONFIG);
}

// Get messaging instance (will be created when config is received)
const getMessaging = () => {
  try {
    return firebase.messaging();
  } catch (err) {
    console.warn('Firebase messaging not ready yet', err);
    return null;
  }
};

globalThis.addEventListener("push", (event) => {

  const raw = event.data.json();
  const data = raw.data || {};

  const tipo = (data.tipo || "Sistema").toLowerCase();

  let title = data.title || "Notificación";
  let body  = data.body  || "Tienes una alerta";

  let options = {
    body: body,
    icon: "/icons/pngegg.png",
    badge: "/icons/badge.png",
    data: data
  };

  switch (tipo) {

    case "Mensaje":
      title = data.title || "Nuevo mensaje";
      options.icon  = "/icons/pngegg.png";
      options.badge = "/icons/badge.png";
      options.sound = "/sounds/notification-sound.mp3";
      options.vibrate = [150, 80, 150];
      break;

    case "Alerta":
      title = data.title || "Alerta importante";
      options.icon  = "/icons/pngegg.png";
      options.sound = "/sounds/notification-sound.mp3";
      options.vibrate = [300, 100, 300];
      break;

    case "Sistema":
      title = data.title || "Notificación del sistema";
      options.sound = "/sounds/notification-sound.mp3";
      options.icon = "/icons/pngegg.png";
      break;

    default:
      break;
  }

  event.waitUntil(
    globalThis.registration.showNotification(title, options)
  );
});

globalThis.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const url = "/mensajes";
  event.waitUntil(clients.openWindow(url));
});
