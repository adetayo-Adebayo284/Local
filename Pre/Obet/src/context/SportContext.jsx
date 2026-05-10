import React, { createContext, useContext, useState } from "react";

const SportContext = createContext(null);

export const SportProvider = ({ children }) => {
  const [selectedSport, setSelectedSport] = useState("Basketball"); // default

  return (
    <SportContext.Provider value={{ selectedSport, setSelectedSport }}>
      {children}
    </SportContext.Provider>
  );
};

export const useSport = () => {
  const context = useContext(SportContext);
  if (!context) {
    throw new Error("useSport must be used within a SportProvider");
  }
  return context;
};
