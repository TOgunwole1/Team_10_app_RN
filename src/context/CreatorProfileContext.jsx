import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { uiImages } from "../data/mockData";
import { api } from "../utils/api";

const CreatorProfileContext = createContext(null);

const defaultProfile = {
  displayName: "Pixel Creator",
  tagline: "Building worlds one update at a time",
  avatarUri: uiImages.profileAvatar,
  bio: "",
  websiteUrl: "",
  location: "",
  userId: null,
};

export function CreatorProfileProvider({ children }) {
  const [profile, setProfile] = useState(defaultProfile);
  const [profileLoading, setProfileLoading] = useState(true);

  // Bootstrap profile from /api/auth/me on mount.
  // The endpoint returns { user: { id, profile: { displayName, bio, avatarUrl, websiteUrl, location, ... } } }
  const fetchProfile = useCallback(async () => {
    try {
      setProfileLoading(true);
      const data = await api.get("/api/auth/me");
      const user = data?.user;
      if (!user) return;

      const remoteProfile = user.profile || {};
      setProfile((current) => ({
        ...current,
        userId: user.id ?? current.userId,
        displayName: remoteProfile.displayName || user.displayName || current.displayName,
        // bio maps to tagline display; keep both fields for edit screen
        tagline: remoteProfile.bio || current.tagline,
        bio: remoteProfile.bio || current.bio,
        avatarUri: remoteProfile.avatarUrl || current.avatarUri,
        websiteUrl: remoteProfile.websiteUrl || current.websiteUrl,
        location: remoteProfile.location || current.location,
      }));
    } catch {
      // Network failure — keep whatever state we have (could be defaults or
      // a previously cached update from the edit screen).
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Merge a patch into local state immediately (called after a successful PUT).
  const updateProfile = useCallback((patch) => {
    setProfile((current) => ({
      ...current,
      ...patch,
    }));
  }, []);

  const value = useMemo(
    () => ({
      profile,
      profileLoading,
      updateProfile,
      refetchProfile: fetchProfile,
    }),
    [profile, profileLoading, updateProfile, fetchProfile],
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
