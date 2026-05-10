import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

/**
 * Reusable hook for fetching data with initial load + refresh.
 *
 * @param {Function} thunk - Redux thunk action (must return { success, error? }).
 * @param {string|number|null} usersDocId - dependency key (e.g., userId). Fetch runs when it changes.
 * @param {Function} onRefresh - optional callback after refresh completes.
 */
export default function useFetchWithRefresh({ thunk, usersDocId, onRefresh }) {
  const dispatch = useDispatch();
  const [initialLoading, setInitialLoading] = useState(true); // first load
  const [refreshing, setRefreshing] = useState(false); // pull-to-refresh
  const [fetchError, setFetchError] = useState(null);

  const handleRefresh = async (isPullRefresh = false) => {
    if (!usersDocId) return;

    if (isPullRefresh) {
      setRefreshing(true);
    } else {
      setInitialLoading(true);
    }

    setFetchError(null);

    try {
      const res = await dispatch(thunk(usersDocId));
      if (res?.success) {
        setFetchError(null);
      } else {
        setFetchError(res?.error || "Failed to fetch data");
      }
    } catch (err) {
      setFetchError("Unexpected error occurred");
    } finally {
      if (isPullRefresh) {
        setRefreshing(false);
      } else {
        setInitialLoading(false);
      }
      onRefresh?.();
    }
  };

  useEffect(() => {
    if (!usersDocId) return;
    handleRefresh(false); // initial load
  }, [usersDocId]);

  return { initialLoading, refreshing, fetchError, handleRefresh };
}
