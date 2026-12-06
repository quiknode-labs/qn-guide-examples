import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Quicknode sample app kit first: tokens, components and the app chrome. Fonts load from index.html.
import "../../qn-kit/index.css";
import { ToastProvider } from "./ui.tsx";
import "./app.css";
import { App } from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>,
);
