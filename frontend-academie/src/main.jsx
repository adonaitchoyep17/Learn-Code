import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { detectNotFoundShell } from "./ssr/boot.js";
import "katex/dist/katex.min.css";
import "./styles/tokens.css";
import "./index.css";

detectNotFoundShell();

const tree = (
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>
);

const root = document.getElementById("root");
if (root.hasChildNodes()) hydrateRoot(root, tree);
else createRoot(root).render(tree);
