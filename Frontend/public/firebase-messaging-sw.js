importScripts("https://www.gstatic.com/firebasejs/9.6.10/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/9.6.10/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyC7nwSAcifGLq8_yM9JWieEvmtnV-INHik",
  authDomain: "bookshare-4b131.firebaseapp.com",
  projectId: "bookshare-4b131",
  storageBucket: "bookshare-4b131.firebasestorage.app",
  messagingSenderId: "348456690576",
  appId: "1:348456690576:web:9879207f289664dd4b0915"
});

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
