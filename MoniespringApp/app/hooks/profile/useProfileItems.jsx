import { useEffect, useState, useContext } from "react";
import { InteractionManager } from "react-native";
import { fetchProfileItems } from "../../utils/profile/FetchProfileItems";
import { NetworkContext } from "../../context/network/NetworkProvider";
export const useProfileItems = () => {
  const [profileItems, setProfileItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isConnected } = useContext(NetworkContext);

  useEffect(() => {
    let isMounted = true;
    let task;

    const fetchData = async () => {
      if (!isConnected) {
        await new Promise((resolve) => setTimeout(resolve, 5000));
        if (!isConnected && isMounted) {
          setError("No internet connection.");
          setLoading(false);
          return;
        }
      }

      try {
        const data = await fetchProfileItems();
        if (isMounted) {
          setProfileItems(data);
        }
      } catch (err) {
        if (isMounted) setError("Failed to load profile items.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    task = InteractionManager.runAfterInteractions(fetchData);

    return () => {
      isMounted = false;
      task?.cancel?.();
    };
  }, [isConnected]);

  return { profileItems, loading, error };
};
