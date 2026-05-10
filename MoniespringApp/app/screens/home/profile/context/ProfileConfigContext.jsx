import { useState, useEffect } from "react";
import { useUser } from "../../../../context/user/usercontext/UserContext";
import { useIdentity } from "../../../../context/user/hooks/useIdentity";
import userProfileConfigItems from "../components/userProfileConfigItems";

export const useProfileConfig = () => {
  const { userProfile, ninProfile, bvnProfile } = useUser();
  const { trueIdentity, displayName, initials, avatarSource } = useIdentity();

  const [profileItems, setProfileItems] = useState(userProfileConfigItems);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  return {
    profileItems,
    userProfile,
    ninProfile,
    bvnProfile,
    userIdentity: { trueIdentity, displayName, initials, avatarSource },
    loading,
    error,
  };
};
