// ThemeContext.jsx
import React, { createContext, useState, useContext } from "react";

// Define the initial theme
const initialTheme = {
  primaryColor: "#EF5862", // Default theme color (red/pink from your current code)
  secondaryColor: "#2563eb", // Default blue for Agent/primary buttons
};

// Create the context
const ThemeContext = createContext(initialTheme);

/**
 * Custom hook to use the theme context.
 * @returns {{theme: object, setTheme: function}}
 */
export const useTheme = () => useContext(ThemeContext);

/**
 * Provider component that holds the theme state.
 * @param {{children: React.ReactNode}} props
 */
export const ThemeContextProvider = ({ children }) => {
  const [theme, setTheme] = useState(initialTheme);

  // Function to easily update just the primary color
  const updatePrimaryColor = (newColor) => {
    setTheme((prevTheme) => ({
      ...prevTheme,
      primaryColor: newColor,
    }));
  };

  const contextValue = {
    theme,
    updatePrimaryColor,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};
