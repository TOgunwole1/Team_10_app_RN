import React, { createContext, useContext, useMemo, useState } from "react";
import { uiImages } from "../data/mockData";

const CreatorProfileContext = createContext(null);

const defaultProfile = {
  displayName: "Pixel Creator",
  tagline: "Building worlds one update at a time",
  avatarUri: uiImages.profileAvatar,
};

export function CreatorProfileProvider({ children }) {
  const [profile, setProfile] = useState(defaultProfile);

  const updateProfile = (patch) => {
    setProfile((current) => ({
      ...current,
      ...patch,
    }));
  };

  const value = useMemo(
    () => ({
      profile,
      updateProfile,
    }),
    [profile],
  );

  return (
    <CreatorProfileContext.Provider value={value}>
      {children}
    </CreatorProfileContext.Provider>
  );
}

export function useCreatorProfile() {
  const context = useContext(CreatorProfileContext);

  if (!context) {
    throw new Error(
      "useCreatorProfile must be used within a CreatorProfileProvider",
    );
  }

  return context;
}
