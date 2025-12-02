import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css"; // Ensure global styles are applied
import { HashRouter, Router } from "react-router-dom"; // ⬅️ IMPORT HashRouter here
import { ThemeContextProvider } from "./ThemeContextProvider";

// Define the widget on the window object
window.MyWidget = {
  /**
   * Initializes and mounts the React application into a specified container.
   * @param {object} options - Configuration options, including targetId.
   */
  init: (options = {}) => {
    // Use targetId from options or a default ID
    const containerId = options.targetId || "my-widget-root";
    let container = document.getElementById(containerId);

    // If container doesn't exist, create it and append to body
    if (!container) {
      container = document.createElement("div");
      container.id = containerId;
      document.body.appendChild(container);
    }

    // Initialize and render the App component
    const root = ReactDOM.createRoot(container);
    root.render(
      <HashRouter>
        {" "}
        {/* ⬅️ Use HashRouter directly */}
        <ThemeContextProvider>
          <App {...options} />
        </ThemeContextProvider>
      </HashRouter>
    );
  },
};

// Auto-mount for immediate rendering on page load
window.MyWidget.init();
