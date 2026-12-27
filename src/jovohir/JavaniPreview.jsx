import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "../index.css";
import { JavaniRoutes } from "./JavaniRoutes";
if (!location.hash) location.replace("#/catalog");
createRoot(document.getElementById("root")).render(
  <HashRouter useTransitions={false}>
    <JavaniRoutes apiBase="http://127.0.0.1:3001" />
  </HashRouter>,
);
