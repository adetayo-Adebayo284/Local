import React, { createContext, useContext, useEffect, useState } from "react";
import {FetchProfileItems }from "../../utils/profile/FetchProfileItems";


const ProfileConfigContext = createContext();

export const ProfileConfigProvider = ({ children }) => {
  const [profileItems, setProfileItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadItems = async () => {
      const data = await FetchProfileItems();
      setProfileItems(data);
      setLoading(false);
    };
    loadItems();
  }, []);

  return (
    <ProfileConfigContext.Provider value={{ profileItems, loading }}>
      {children}
    </ProfileConfigContext.Provider>
  );
};

export const useProfileConfig = () => useContext(ProfileConfigContext);
