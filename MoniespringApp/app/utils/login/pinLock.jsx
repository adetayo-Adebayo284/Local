import AsyncStorage from "@react-native-async-storage/async-storage";

const LOCK_DURATION = 2 * 60 * 1000; // 2 minutes

const getAttemptKey = (userId) => `pin_attempts_${userId}`;
const getLockStartKey = (userId) => `pin_lock_start_${userId}`;

export const getAttempts = async (userId) => {
  const attempts = await AsyncStorage.getItem(getAttemptKey(userId));
  return attempts ? parseInt(attempts) : 4;
};

export const setAttempts = async (userId, count) => {
  await AsyncStorage.setItem(getAttemptKey(userId), count.toString());
};

export const startLockout = async (userId) => {
  const now = Date.now();
  await AsyncStorage.setItem(getLockStartKey(userId), now.toString());
};

export const isLockedOut = async (userId) => {
  const lockStart = await AsyncStorage.getItem(getLockStartKey(userId));
  if (!lockStart) return { locked: false };

  const elapsed = Date.now() - parseInt(lockStart);
  if (elapsed < LOCK_DURATION) {
    const remaining = LOCK_DURATION - elapsed;
    return { locked: true, remaining };
  } else {
    await clearLock(userId);
    return { locked: false };
  }
};

export const clearLock = async (userId) => {
  await AsyncStorage.multiRemove([
    getAttemptKey(userId),
    getLockStartKey(userId),
  ]);
};
