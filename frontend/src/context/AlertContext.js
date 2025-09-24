// src/context/AlertContext.js
import React, { createContext, useState } from 'react';

export const AlertContext = createContext();

export const AlertProvider = ({ children }) => {
  const [activeAlert, setActiveAlert] = useState(null);

  return (
    <AlertContext.Provider value={{ activeAlert, setActiveAlert }}>
      {children}
    </AlertContext.Provider>
  );
};
export default AlertProvider; 