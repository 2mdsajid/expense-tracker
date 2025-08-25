import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Render App
createRoot(document.getElementById("root")!).render(<App />);

// ✅ Register Service Worker (handled by vite-plugin-pwa)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      console.log("Service Worker registered:", registration);
    } catch (error) {
      console.error("Service Worker registration failed:", error);
    }
  });
}
