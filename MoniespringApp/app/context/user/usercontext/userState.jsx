// userState.js
import { useReducer, useCallback } from "react";

/**
 * useUserState
 * Replacement for your previous state hook — uses a reducer to keep updates atomic and predictable.
 *
 * Exposes:
 *  - user, setUser
 *  - loading, setLoading
 *  - avatar, setAvatar
 *  - signupData, setSignupData
 *  - userProfile, setUserProfile
 *  - ninProfile, setNinProfile
 *
 * All setters accept either a value OR an updater function (prev => next) for compatibility.
 */

const initialState = {
  user: null,
  loading: true,
  avatar: null,
  signupData: {},

  // userProfile shape used by your userProfile helpers
  userProfile: {
    email: null,
    mobile: null,
    address: null,
    state: null,
    lga: null,
    city: null,
    politicalExposed: false,
    politicalPeriod: null,
    politicalTitle: null,
  },

  // ninProfile shape used in isLoggedIn check
  ninProfile: {
    nin: null,
    first_name: null,
    middle_name: null,
    surname: null,
    gender: null,
    dob: null,
    phone: null,
    userId: null,
  },

  // bvnProfile
  bvnProfile: {
    bvn: null,
    first_name: null,
    middle_name: null,
    surname: null,
    gender: null,
    dob: null,
    phone: null,
    userId: null,
  },
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_USER": {
      const payload = action.payload;
      // allow functional updater
      const nextUser =
        typeof payload === "function" ? payload(state.user) : payload;
      return { ...state, user: nextUser };
    }

    case "SET_LOADING":
      return { ...state, loading: !!action.payload };

    case "SET_AVATAR": {
      const payload = action.payload;
      const nextAvatar =
        typeof payload === "function" ? payload(state.avatar) : payload;
      return { ...state, avatar: nextAvatar };
    }

    case "SET_SIGNUP_DATA": {
      const payload = action.payload;
      const next =
        typeof payload === "function"
          ? payload(state.signupData)
          : { ...state.signupData, ...(payload || {}) };
      return { ...state, signupData: next };
    }

    case "SET_USER_PROFILE": {
      const payload = action.payload;
      const next =
        typeof payload === "function"
          ? payload(state.userProfile)
          : { ...state.userProfile, ...(payload || {}) };
      return { ...state, userProfile: next };
    }

    case "SET_NIN_PROFILE": {
      const payload = action.payload;
      const next =
        typeof payload === "function"
          ? payload(state.ninProfile)
          : { ...state.ninProfile, ...(payload || {}) };
      return { ...state, ninProfile: next };
    }

    case "SET_BVN_PROFILE": {
      const payload = action.payload;
      const next =
        typeof payload === "function"
          ? payload(state.bvnProfile)
          : { ...state.bvnProfile, ...(payload || {}) };
      return { ...state, bvnProfile: next };
    }
    case "SET_USER_REF_CODE": {
      return {
        ...state,
        user: {
          ...state.user,
          userUniqueRefCode: action.payload,
        },
      };
    }

    case "RESET_ALL":
      return { ...initialState, loading: false };

    default:
      return state;
  }
}

export function useUserState() {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Setters accept either direct value or updater function to match your current usage
  const setUser = useCallback(
    (v) => dispatch({ type: "SET_USER", payload: v }),
    []
  );
  const setLoading = useCallback(
    (v) => dispatch({ type: "SET_LOADING", payload: v }),
    []
  );
  const setAvatar = useCallback(
    (v) => dispatch({ type: "SET_AVATAR", payload: v }),
    []
  );
  const setSignupData = useCallback(
    (v) => dispatch({ type: "SET_SIGNUP_DATA", payload: v }),
    []
  );
  const setUserProfile = useCallback(
    (v) => dispatch({ type: "SET_USER_PROFILE", payload: v }),
    []
  );
  const setNinProfile = useCallback(
    (v) => dispatch({ type: "SET_NIN_PROFILE", payload: v }),
    []
  );
  const setBvnProfile = useCallback(
    (v) => dispatch({ type: "SET_BVN_PROFILE", payload: v }),
    []
  );
  const setUserRefCode = useCallback(
    (v) => dispatch({ type: "SET_USER_REF_CODE", payload: v }),
    []
  );

  const resetAll = useCallback(() => dispatch({ type: "RESET_ALL" }), []);

  return {
    // state
    user: state.user,
    loading: state.loading,
    avatar: state.avatar,
    signupData: state.signupData,
    userProfile: state.userProfile,
    ninProfile: state.ninProfile,
    bvnProfile: state.bvnProfile,

    setUser,
    setUserRefCode,
    setLoading,
    setAvatar,
    setSignupData,
    setUserProfile,
    setNinProfile,
    setBvnProfile,
    resetAll,
  };
}
