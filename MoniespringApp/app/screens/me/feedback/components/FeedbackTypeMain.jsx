import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  InteractionManager,
  ActivityIndicator,
} from "react-native";

import { Colors } from "../../../../constants/Colors";
import { useNavigation } from "@react-navigation/native";
import { ModalActions } from "../../../../components/customBottmSheet/utils/ModalActions";
import { submitFeedback } from "../services/FeedbackRateService";
import { account } from "../../../../lib/appwrite";
import * as ImagePicker from "expo-image-picker";
import FormFeedbackType from "./FormFeedbackType";
import FeedbackTypeDesc from "./FeedbackTypeDesc";
import ThemedBtn from "../../../../components/themedui/ThemedBtn";
import Spacer from "../../../../components/themedui/Spacer";
import ThemedCard from "../../../../components/themedui/ThemedCard";
import FeedBackRatingStar from "./FeedBackRatingStar";
import styles from "../styles/FeedbackTypeStyle";
import uploadToAppwrite from "../../../home/profile/changeAvatar/service/uploadToAppwrite";

const TYPE_OPTIONS = ["Crash", "Suggestions", "Others"];

export default function FeedbackTypeMain() {
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [showContent, setShowContent] = useState(false);
  const [description, setDescription] = useState("");
  const [uploadingSlot, setUploadingSlot] = useState(null); // ← FIXED: per slot now
  const [rating, setRating] = useState(0);
  const [ratingResetKey, setRatingResetKey] = useState(0);
  const isValid = description.trim().length >= 10 && selectedTypes.length > 0;
  const navigation = useNavigation();
  const [attachment, setAttachment] = useState(null);
  const [mounting, setMounting] = useState(true);
  const [attachment1, setAttachment1] = useState(null);
  const [attachment2, setAttachment2] = useState(null);

  const showLoader = (dbg = true) => {
    navigation.navigate("LoaderScrn", { dbg });
  };

  const hideLoader = () => {
    if (navigation.canGoBack && navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const toggleType = (type) => {
    setSelectedTypes([type]);
  };

  const SubmitSuccess = () => {
    const actionId = `success_${Date.now()}`;
    ModalActions[actionId] = {
      onConfirm: async () => {
        await ModalActions[actionId]?.closeSheet?.();
      },
    };
    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      dbgOut: true,
      dbg: true,
      dbgPan: true,
      sheetHeight: 250,
      sheetType: "feedBackrateSuc",
    });
  };

  const SubmitErr = (retryCallback = () => {}) => {
    const actionId = `error_${Date.now()}`;
    ModalActions[actionId] = {
      onConfirm: async () => {
        await ModalActions[actionId]?.closeSheet?.();
        showLoader(true);
        setTimeout(() => {
          hideLoader();
          retryCallback();
        }, 250);
      },
    };
    navigation.navigate("BottomSheetModalScreen", {
      actionId,
      dbgOut: true,
      dbg: true,
      dbgPan: true,
      sheetType: "feedBackrateErr",
    });
  };

  const looksRemote = (uri) => /^https?:\/\//i.test(uri);

  const handleAttach = async (slot = 1) => {
    if (uploadingSlot) return; // ← now checks correct state

    try {
      const permRes = await ImagePicker.requestMediaLibraryPermissionsAsync();
      const granted =
        permRes?.status === "granted" ||
        permRes?.granted === true ||
        permRes?.status === "limited";
      if (!granted) {
        Alert.alert(
          "Permission required",
          "Please allow access to your photos."
        );
        return;
      }

      // prefer the new enum, fall back to older exports
      const getMediaImages = () => {
        if (
          ImagePicker &&
          ImagePicker.MediaType &&
          ImagePicker.MediaType.Images
        )
          return ImagePicker.MediaType.Images;
        if (
          ImagePicker &&
          ImagePicker.MediaTypeOptions &&
          ImagePicker.MediaTypeOptions.Images
        )
          return ImagePicker.MediaTypeOptions.Images;
        if (ImagePicker && ImagePicker.MediaType) return ImagePicker.MediaType;
        if (ImagePicker && ImagePicker.MediaTypeOptions)
          return ImagePicker.MediaTypeOptions;
        return "Images";
      };

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: getMediaImages(),
        quality: 0.8,
        allowsEditing: false,
      });

      const cancelled = result?.canceled ?? false;
      const pickedUri = result?.assets?.[0]?.uri ?? result?.uri;

      if (cancelled || !pickedUri) return;

      const obj = { fileId: null, uri: pickedUri, local: true };

      if (slot === 1) setAttachment1(obj);
      else setAttachment2(obj);
    } catch (err) {
      console.error("Attachment pick error:", err);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const handleRemoveAttachment = (slot = 1) => {
    if (slot === 1) setAttachment1(null);
    else setAttachment2(null);
  };

  const handleSubmit = async () => {
    // helper (self-contained)
    const delay = (ms) => new Promise((res) => setTimeout(res, ms));

    if (!isValid) {
      SubmitErr();
      return;
    }

    showLoader();

    try {
      const user = await account.get();
      let uri1ToSubmit = null;
      let uri2ToSubmit = null;

      // Debug: show attachments before upload
      console.log(
        "DEBUG: submitting attachments. attachment1=",
        attachment1,
        "attachment2=",
        attachment2
      );

      // === Upload attachment 1 (if local) ===
      if (attachment1 && attachment1.uri && !looksRemote(attachment1.uri)) {
        setUploadingSlot(1);
        const uploadRes1 = await uploadToAppwrite(attachment1.uri);
        setUploadingSlot(null);

        if (!uploadRes1 || !uploadRes1.ok) {
          // upload failed -> hide loader, small delay, show alert, show error flow
          hideLoader();
          await delay(200);
          Alert.alert(
            "Upload Failed",
            uploadRes1?.error?.message || "Try again"
          );
          SubmitErr();
          return;
        }

        console.log("DEBUG: uploadRes1=", uploadRes1);
        uri1ToSubmit = uploadRes1.uri || attachment1.uri;

        // update attachment1 to reflect uploaded fileId/uri (to show in UI)
        try {
          setAttachment1((prev) => ({
            ...(prev || {}),
            fileId: uploadRes1.fileId || prev?.fileId,
            uri: uploadRes1.uri || prev?.uri,
            local: false,
          }));
        } catch (e) {
          // swallow UI set errors
          console.warn("setAttachment1 failed", e);
        }
      } else if (attachment1?.uri) {
        // remote or already URL
        uri1ToSubmit = attachment1.uri;
      }

      // === Upload attachment 2 (if local) ===
      if (attachment2 && attachment2.uri && !looksRemote(attachment2.uri)) {
        setUploadingSlot(2);
        const uploadRes2 = await uploadToAppwrite(attachment2.uri);
        setUploadingSlot(null);

        if (!uploadRes2 || !uploadRes2.ok) {
          hideLoader();
          await delay(200);
          Alert.alert(
            "Upload Failed",
            uploadRes2?.error?.message || "Try again"
          );
          SubmitErr();
          return;
        }

        console.log("DEBUG: uploadRes2=", uploadRes2);
        uri2ToSubmit = uploadRes2.uri || attachment2.uri;

        // update attachment2 to reflect uploaded fileId/uri (to show in UI)
        try {
          setAttachment2((prev) => ({
            ...(prev || {}),
            fileId: uploadRes2.fileId || prev?.fileId,
            uri: uploadRes2.uri || prev?.uri,
            local: false,
          }));
        } catch (e) {
          console.warn("setAttachment2 failed", e);
        }
      } else if (attachment2?.uri) {
        uri2ToSubmit = attachment2.uri;
      }

      // Defensive: warn if both URIs are identical
      if (uri1ToSubmit && uri2ToSubmit && uri1ToSubmit === uri2ToSubmit) {
        console.warn("DEBUG: Both uploaded URIs are identical", uri1ToSubmit);
      }

      const attachmentsToSend = [uri1ToSubmit, uri2ToSubmit].filter(Boolean);

      // Appwrite DB field `attachments` expects a string (<=600 chars)
      let attachmentsPayload = "";
      if (attachmentsToSend.length === 1) {
        attachmentsPayload = attachmentsToSend[0];
      } else if (attachmentsToSend.length > 1) {
        const joined = attachmentsToSend.join(",");
        if (joined.length <= 600) attachmentsPayload = joined;
        else {
          console.warn(
            "Attachments combined too long for DB, sending first URL only"
          );
          attachmentsPayload = attachmentsToSend[0];
        }
      }

      // Submit feedback to server
      const res = await submitFeedback({
        userId: user.$id,
        rating,
        type: selectedTypes[0],
        description,
        attachments: attachmentsPayload,
      });

      hideLoader();
      await delay(200);

      if (!res || !res.success) {
        SubmitErr();
        return;
      }

      // success
      SubmitSuccess();

      // reset UI/state
      setSelectedTypes([]);
      setDescription("");
      setRating(0);
      setRatingResetKey(Date.now());
      setAttachment1(null);
      setAttachment2(null);
    } catch (err) {
      try {
        hideLoader();
        await delay(200);
      } catch (e) {
        // ignore
      }

      console.error("Feedback submit error:", err);
      SubmitErr();
    }
  };

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      setTimeout(() => {
        setMounting(false);
      }, 600);
    });
    return () => task.cancel();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      {mounting ? (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color={Colors.black} />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={10}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.headerBg}>
              <Image
                source={{
                  uri: "https://fra.cloud.appwrite.io/v1/storage/buckets/67ffd7e40014d931ed0d/files/6929060f002690971240/view?project=67ffd77c0006f3f6290a&mode=admin",
                }}
                style={styles.headerImgAbsolute}
                resizeMode="contain"
              />
              <View style={styles.headerTextWrap}>
                <Text style={styles.referText}>What are you not </Text>
                <Text style={[styles.earnText, { color: Colors.black }]}>
                  satisfied with?
                </Text>
              </View>
            </View>

            <ThemedCard style={styles.cardContainer}>
              <FormFeedbackType
                options={TYPE_OPTIONS}
                selected={selectedTypes}
                onToggle={toggleType}
              />
              <Spacer height={35} />
              <FeedbackTypeDesc
                value={description}
                onChange={setDescription}
                attachment1={attachment1}
                attachment2={attachment2}
                onAttach={(slot) => handleAttach(slot)}
                uploadingSlot={uploadingSlot} // ← CHANGED FROM isUploading
                onRemoveAttachment={(slot) => handleRemoveAttachment(slot)}
              />
              <Spacer height={35} />
              <FeedBackRatingStar
                onRatingChange={setRating}
                key={ratingResetKey}
              />
              <Spacer height={35} />
              <ThemedBtn
                title={"Submit"}
                activeOpacity={0.8}
                onPress={handleSubmit}
                disabled={!isValid}
                width={"100%"}
                paddingVertical={14}
              />
            </ThemedCard>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}
