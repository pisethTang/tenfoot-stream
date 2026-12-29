import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@tenfoot-stream/ui/style.css";
import "./tv.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
