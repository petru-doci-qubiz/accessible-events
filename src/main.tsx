import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { AnnouncerProvider } from "./context/AnnouncerContext";
import { ToastProvider } from "./context/ToastContext";
import { ensureSeedData } from "./lib/seed";
import "./index.css";

ensureSeedData();

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error('Root element "#root" was not found in the document.');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AnnouncerProvider>
        <ToastProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ToastProvider>
      </AnnouncerProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
