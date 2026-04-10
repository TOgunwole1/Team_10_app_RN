import React, { createContext, useContext, useMemo, useState } from "react";

const CreatorProfileContext = createContext(null);

const defaultProfile = {
  displayName: "Pixel Creator",
  tagline: "Building worlds one update at a time",
  avatarUri:
    "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=320&q=80",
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
