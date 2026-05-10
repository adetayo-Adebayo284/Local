import React, { createContext, useContext, useEffect, useState } from "react";
import { account, databases, functions } from "../lib/appwrite";
import {
  APPWRITE_DATABASE_ID,
  APPWRITE_USERS_COLLECTION_ID,
  APPWRITE_WALLETS_COLLECTION_ID,
  APPWRITE_FUNCTION_SET_PAYMENT_PIN_ID,
} from "@env";

import { Permission, Role } from "appwrite";
import { ID, Query } from "appwrite";

import CryptoJS from "crypto-js";
import AsyncStorage from "@react-native-async-storage/async-storage";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [avatar, setAvatar] = useState(null);

  const [signupData, setSignupData] = useState({ phone: null, email: null });

  const [userProfile, setUserProfile] = useState({
    email: null,
    mobile: null,
    address: null,
    state: null,
    lga: null,
    city: null,
    politicalExposed: false,
    politicalPeriod: null,
    politicalTitle: null,
  });

  /* NIN PROFILE */
  const [ninProfile, setNinProfile] = useState({
    nin: null,
    first_name: null,
    surname: null,
    gender: null,
    dob: null,
  });

  const getCurrentUser = async () => {
    try {
      const currentUser = await account.get();

      setUserProfile({
        email: currentUser.email,
        mobile: currentUser?.prefs?.mobile?.startsWith("+234")
          ? currentUser.prefs.mobile
          : "0" + currentUser.prefs.mobile,
        address: currentUser?.prefs?.address || "",
        state: currentUser?.prefs?.state || "",
        lga: currentUser?.prefs?.lga || "",
        city: currentUser?.prefs?.city || "",
      });

      // Fetch your saved user document to get NIN details and usersDocId
      const userDocs = await databases.listDocuments(
        APPWRITE_DATABASE_ID,
        APPWRITE_USERS_COLLECTION_ID,
        [Query.equal("email", currentUser.email)]
      );

      if (userDocs?.documents?.length > 0) {
        const userDoc = userDocs.documents[0];

        const gender = userDoc.gender?.toLowerCase() || "";
        setNinProfile({
          nin: userDoc.nin || null,
          first_name: userDoc.first_name || null,
          middle_name: userDoc.middle_name || null,
          surname: userDoc.surname || null,
          gender: gender,
          dob: userDoc.dob || null,
        });

        // SET AVATAR BASED ON GENDER:
        if (gender === "male") {
          setAvatar(require("../../assets/images/avatard/male.png"));
        } else if (gender === "female") {
          setAvatar(require("../../assets/images/avatard/female.png"));
        } else {
          setAvatar(require("../../assets/images/avatard/default.png"));
        }

        //  SET MERGED USER: Appwrite account + custom userDoc
        setUser({
          ...currentUser,
          ...userDoc,
          usersDocId: userDoc.$id,
          appwriteId: currentUser.$id,
          userPaymentPin: userDoc.userPaymentPin || "",
        });

        console.log(" Set user with usersDocId:", userDoc.$id);
      } else {
        // fallback if no custom doc found
        setUser(currentUser);
        console.warn(" No userDoc found for:", currentUser.email);
      }
    } catch (err) {
      if (!err.message?.includes("missing scope (account)")) {
        console.error("getCurrentUser error:", err.message);
      }
      setUser(null);
      setUserProfile({ email: null, mobile: null, address: null });
    } finally {
      setLoading(false);
    }
  };

  const updateUserProfile = async (newData) => {
    try {
      await account.updatePrefs({
        ...user?.prefs,
        ...newData,
      });

      setUserProfile((prev) => ({
        ...prev,
        ...newData,
      }));
    } catch (err) {
      console.error("Failed to update user profile:", err.message);
    }
  };

  const completeSignup = async (passcode, updateUserNow = false) => {
    let { phone, email } = signupData;

    const plainPhone = phone.replace(/\s/g, "");
    const appwritePhone = plainPhone.startsWith("0")
      ? `234${plainPhone.slice(1)}`
      : plainPhone;

    const hashedPasscode = CryptoJS.SHA256(passcode).toString();
    const generatedPassword = `${plainPhone}-${hashedPasscode}`;

    // 1. Create Appwrite user account
    const newUser = await account.create("unique()", email, generatedPassword);

    // 2. Create login session
    await account.createEmailPasswordSession(email, generatedPassword);
    console.log("🔧 Wallet Collection ID:", APPWRITE_WALLETS_COLLECTION_ID);

    //3 Create wallet for the user
    await databases.createDocument(
      APPWRITE_DATABASE_ID,
      APPWRITE_WALLETS_COLLECTION_ID, // use the ENV collection ID here
      "unique()",
      {
        userId: newUser.$id,
        mainBalance: 10000000, // ₦100,000 in kobo
        referralBalance: 0, // ₦0
      },
      [
        Permission.read(Role.user(newUser.$id)),
        Permission.update(Role.user(newUser.$id)),
        Permission.delete(Role.user(newUser.$id)),
        Permission.write(Role.user(newUser.$id)),
      ]
    );

    // 4. Save to account prefs
    await account.updatePrefs({
      mobile: plainPhone,
      email: email,
      state,
      lga,
      city,
      address,
      sourceOfIncome: userProfile?.sourceOfIncome || "",
      occupation: userProfile?.occupation || "",
      annualIncome: userProfile?.annualIncome || "",
      politicalExposed: userProfile?.politicalExposed || false,
      politicalPeriod: userProfile?.politicalPeriod || "",
      politicalTitle: userProfile?.politicalTitle || "",
    });

    // 5. Normalize gender
    const rawGender = ninProfile?.gender?.toLowerCase();
    const normalizedGender =
      rawGender === "female" ? "female" : rawGender === "male" ? "male" : "";

    if (!normalizedGender) {
      console.warn(" Invalid gender from NIN profile:", ninProfile?.gender);
    }

    if (normalizedGender === "male") {
      setAvatar(require("../../assets/images/avatard/male.png"));
    } else if (normalizedGender === "female") {
      setAvatar(require("../../assets/images/avatard/female.png"));
    } else {
      setAvatar(require("../../assets/images/avatard/default.png"));
    }

    // 6. Normalize DOB (from format like "1990_JULY_13" to "1990-07-13")
    const rawDob = ninProfile?.dob || "";

    const normalizeDob = (dobStr) => {
      const parts = dobStr.split("_");
      if (parts.length !== 3) return "";

      const [year, monthWord, day] = parts;

      const monthMap = {
        JAN: "01",
        FEB: "02",
        MAR: "03",
        APR: "04",
        MAY: "05",
        JUN: "06",
        JUL: "07",
        JULY: "07",
        AUG: "08",
        SEP: "09",
        OCT: "10",
        NOV: "11",
        DEC: "12",
      };

      const month = monthMap[monthWord.toUpperCase()] || "01";
      const paddedDay = day.padStart(2, "0");

      return `${year}-${month}-${paddedDay}`;
    };

    const normalizedDob = normalizeDob(rawDob);
    const { state, lga, city, address } = userProfile || {};

    // 7. Construct user data
    const userData = {
      phone: appwritePhone,
      email,
      nin: ninProfile?.nin || "",
      first_name: ninProfile?.first_name || "",
      middle_name: ninProfile?.middle_name || "",
      surname: ninProfile?.surname || "",
      gender: normalizedGender,
      dob: normalizedDob,
      address,
      state,
      lga,
      city,
      passcodeHash: hashedPasscode,
      appwriteId: newUser.$id,
      sourceOfIncome: userProfile?.sourceOfIncome || "",
      occupation: userProfile?.occupation || "",
      annualIncome: userProfile?.annualIncome
        ? String(userProfile.annualIncome).slice(0, 90)
        : null,

      loginBiometric: false,
      transactionBiometric: false,
      transactionPinHash: null,
      politicalExposed: userProfile?.politicalExposed || false,
      politicalPeriod: userProfile?.politicalPeriod || "",
      politicalTitle: userProfile?.politicalTitle || "",
    };

    // 8. Save full user data to database
    await databases.createDocument(
      APPWRITE_DATABASE_ID,
      APPWRITE_USERS_COLLECTION_ID,
      "unique()",
      userData,
      [
        Permission.read(Role.any()),
        Permission.update(Role.user(newUser.$id)),
        Permission.delete(Role.user(newUser.$id)),
        Permission.write(Role.user(newUser.$id)),
      ]
    );

    await account.updateName(
      `${ninProfile?.first_name || ""} ${ninProfile?.middle_name || ""} ${
        ninProfile?.surname || ""
      }`.trim()
    );

    // 9. Refresh current user in context
    /* await getCurrentUser(); */
    if (updateUserNow) {
      await getCurrentUser();
    }
  };

  const checkPhoneExists = async (phone) => {
    try {
      const res = await databases.listDocuments(
        APPWRITE_DATABASE_ID,
        APPWRITE_USERS_COLLECTION_ID,
        [Query.equal("phone", phone)]
      );
      return res.documents.length > 0;
    } catch (err) {
      console.error("Phone check failed:", err.message);
      return false;
    }
  };

  const checkEmailExists = async (email) => {
    try {
      const res = await databases.listDocuments(
        APPWRITE_DATABASE_ID,
        APPWRITE_USERS_COLLECTION_ID,
        [Query.equal("email", email)]
      );
      return res.documents.length > 0;
    } catch (err) {
      console.error("Email check failed:", err.message);
      return false;
    }
  };

  const login = async (identifier, passcodeHash, delaySetUser = false) => {
    try {
      const foundUser = await verifyUserLogin(identifier);
      const email = foundUser.email;
      const phone = foundUser.phone;
      const password = `${phone}-${passcodeHash}`;

      await account.createEmailPasswordSession(email, password);
      await AsyncStorage.setItem("has_just_logged_in", "true");

      if (delaySetUser) {
        setTimeout(() => {
          getCurrentUser();
        }, 2000);
      } else {
        await getCurrentUser();
      }
    } catch (err) {
      throw new Error(
        "Invalid credentials. Please check the email or phone and passcode."
      );
    }
  };

  const verifyUserLogin = async (identifier) => {
    let queries = [];

    if (identifier.includes("@")) {
      queries.push(Query.equal("email", identifier.trim().toLowerCase()));
    } else {
      const cleaned = identifier.replace(/\D/g, "");

      const possibleNumbers = new Set();

      if (cleaned.length === 10) possibleNumbers.add(cleaned);
      if (cleaned.length === 11 && cleaned.startsWith("0")) {
        possibleNumbers.add(cleaned.slice(1));
        possibleNumbers.add("234" + cleaned.slice(1));
      }
      if (cleaned.length === 10) {
        possibleNumbers.add("234" + cleaned);
      }

      const phoneQueries = Array.from(possibleNumbers).map((num) =>
        Query.equal("phone", num)
      );

      queries =
        phoneQueries.length === 1 ? phoneQueries : [Query.or(phoneQueries)];
    }

    try {
      const result = await databases.listDocuments(
        APPWRITE_DATABASE_ID,
        APPWRITE_USERS_COLLECTION_ID,
        queries
      );

      if (result.total === 0) {
        throw new Error("No user found with that email or phone number");
      }

      const foundUser = result.documents[0];

      return {
        ...foundUser,
        usersDocId: foundUser.$id,
      };
    } catch (err) {
      //  Suppress Appwrite console noise if it's a network error
      if (err.message?.includes("Network request failed")) {
        throw new Error("Network request failed"); // short and clean
      }

      // Otherwise rethrow the full error
      throw new Error(err.message || "Unknown error during login");
    }
  };

  const logout = async () => {
    await account.deleteSession("current");
    await AsyncStorage.removeItem("has_just_logged_in");
    setUser(null);
  };

  /* NIN */
  const verifyNIN = async (nin) => {
    try {
      const response = await fetch(
        "https://fra.cloud.appwrite.io/v1/storage/buckets/67ffd7e40014d931ed0d/files/687305e10009b154c2f6/view?project=67ffd77c0006f3f6290a&mode=admin"
      );

      const data = await response.json();
      const found = data.find((item) => item.nin === nin);

      if (found) {
        setNinProfile(found);
        return found;
      } else {
        throw new Error("Invalid NIN provided.");
      }
    } catch {
      throw new Error("Invalid NIN provided.");
    }
  };

  const updatePaymentPin = async (pin) => {
    if (!user?.usersDocId) return;

    try {
      // 1️⃣ set async=false so the call blocks until your function finishes
      const result = await functions.createExecution(
        APPWRITE_FUNCTION_SET_PAYMENT_PIN_ID,
        JSON.stringify({ pin, userDocId: user.usersDocId }),
        false // ← change this from `true` to `false`
      );
      console.log("FULL EXECUTION RESULT:", result);

      // 2️⃣ read from responseBody, not response
      const raw = result.responseBody;
      let response;
      try {
        response = JSON.parse(raw);
      } catch (parseErr) {
        console.error("Failed to parse Appwrite function response:", raw);
        throw new Error("Unexpected response from server");
      }

      if (response.success) {
        setUser((prev) => ({
          ...prev,
          userPaymentPin: pin, // mark as set
        }));
      } else {
        console.error("Server error:", response.error);
        throw new Error("Failed to update PIN");
      }
    } catch (err) {
      console.error("Appwrite Function Error:", err.message);
      throw err;
    }
  };

  useEffect(() => {
    getCurrentUser();
  }, []);

  return (
    <UserContext.Provider
      value={{
        user,
        userProfile,
        getCurrentUser,
        setUserProfile,
        updateUserProfile,
        loading,
        signupData,
        setSignupData,
        completeSignup,
        logout,
        login,
        verifyUserLogin,
        checkPhoneExists,
        checkEmailExists,
        ninProfile,
        verifyNIN,
        avatar,
        setAvatar,
        updatePaymentPin,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
};
