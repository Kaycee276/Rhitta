import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Buffer } from "buffer";
import "@blue-stellar/ui/styles.css";
import "./index.css";
import App from "./App.tsx";
import { StellarWalletProvider } from "./context/StellarWalletContext";

window.Buffer = Buffer;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StellarWalletProvider>
      <App />
    </StellarWalletProvider>
  </StrictMode>,
);
