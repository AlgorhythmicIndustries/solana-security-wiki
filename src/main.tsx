import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App";
import "./wide.css";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Static snapshots contain the unfiltered page. Shared views and the development
// server start with browser state instead.
if (
  root.dataset.page === location.pathname &&
  !location.search &&
  !location.hash
) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
