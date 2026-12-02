import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";
import { App } from "./app/App";
import "./design/fonts";
import "./design/tokens.css";
import "./design/base.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Missing application root.");
}

const app = createRoot(root);
const render = () =>
  app.render(
    <StrictMode>
      <HashRouter>
        <App />
      </HashRouter>
    </StrictMode>,
  );

if (import.meta.env.DEV) {
  void import("./content/course")
    .then(({ validateCourse }) => {
      validateCourse();
      render();
    })
    .catch((error: unknown) => {
      root.textContent = error instanceof Error ? error.message : String(error);
      console.error(error);
    });
} else {
  render();
}
