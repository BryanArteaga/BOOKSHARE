import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { logger } from "./utils/logger";
import setupFetchInterceptor from "./utils/fetchInterceptor";
import ErrorBoundary from "./utils/ErrorBoundary";

// Inicializar logger
logger.info("BookShare App iniciando", {
  userAgent: navigator.userAgent,
  timestamp: new Date().toISOString(),
});

// Inicializar interceptor de fetch
setupFetchInterceptor();
logger.debug("Fetch interceptor activado");

// Registrar global error handler
globalThis.addEventListener('error', (event) => {
  logger.error('Uncaught JavaScript Error', {}, event.error);
});

globalThis.addEventListener('unhandledrejection', (event) => {
  logger.error('Unhandled Promise Rejection', {}, event.reason);
});

if ("serviceWorker" in navigator) {
  try {
    await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    logger.info("Service Worker registrado correctamente");
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    logger.error("Error registrando Service Worker", {}, error);
  }
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </ErrorBoundary>
);