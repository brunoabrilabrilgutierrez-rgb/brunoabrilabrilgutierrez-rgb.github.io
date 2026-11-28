import { useEffect, useState } from "react";
import { storage } from "../lib/storage";
import { defaultProfile, type ProfileData } from "../store/perfil";

export function useProfile() {
  const [profile, setProfile] = useState<ProfileData>(() => {
    const stored = storage.read<ProfileData>("chronotrack.profile");
    if (!stored) return defaultProfile();
    const defaults = defaultProfile();
    return {
      ...defaults,
      ...stored,
      visibility: { ...defaults.visibility, ...stored.visibility },
    };
  });

  useEffect(() => {
    storage.write("chronotrack.profile", profile);
  }, [profile]);

  return [profile, setProfile] as const;
}
