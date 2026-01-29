importScripts("https://www.gstatic.com/firebasejs/9.6.10/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/9.6.10/firebase-messaging-compat.js");

// Firebase config is passed from the main app via global scope
// This ensures secrets are not hardcoded in public files
if (typeof FIREBASE_CONFIG === 'undefined') {
  console.error('FIREBASE_CONFIG not available in Service Worker');
} else {
  firebase.initializeApp(FIREBASE_CONFIG);
}

const messaging = firebase.messaging();

self.addEventListener("push", (event) => {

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
    self.registration.showNotification(title, options)
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const url = "/mensajes";
  event.waitUntil(clients.openWindow(url));
});
