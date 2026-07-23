import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { FiltrosProvider } from "./context/FiltrosContext";
import { ThemeProvider } from "./context/ThemeContext";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <FiltrosProvider>
          <App />
        </FiltrosProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);