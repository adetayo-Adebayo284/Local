import React from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from "react-native";
import styles from "../styles/FeedbackTypeStyle";
import AmountHeader from "../../../../components/amountbox/AmountHeader";
import { CameraAddIc } from "../../../../components/icons/globalicons/ExtraIcons";
import ThemedGray from "../../../../components/themedui/ThemedGray";
import { useThemeColors } from "../../../../context/useThemeColors";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import { Colors } from "../../../../constants/Colors";

const FeedbackTypeDesc = ({
  value,
  onChange,
  attachment1 = null,
  attachment2 = null,
  max = 400,
  onAttach,
  uploadingSlot, // ← NOW PER SLOT
  onRemoveAttachment,
}) => {
  const theme = useThemeColors();

  const btnWidth = 44;
  const gap = 8;
  const firstLeft = 12;
  const secondLeft = firstLeft + btnWidth + gap;

  return (
    <>
      <View style={styles.descHeaderRow}>
        <AmountHeader title="Description" style={styles.sectionLabel} />
        <ThemedGray
          style={styles.charCount}
        >{`${value.length}/${max}`}</ThemedGray>
      </View>

      <View style={styles.descriptionBoxWrapper}>
        <TextInput
          value={value}
          onChangeText={(t) => t.length <= max && onChange(t)}
          placeholder="Please give us more details and attach files so we can better help you (minimum 10 characters)."
          placeholderTextColor={theme.gray}
          multiline
          textAlignVertical="top"
          style={[
            styles.descriptionBox,
            {
              backgroundColor: theme.bgPrimary,
              color: theme.text,
              paddingRight: 12 + btnWidth * 2 + gap + 10,
            },
          ]}
          selectionColor={theme.constColor}
        />

        {/* Slot 1 */}
        <View style={[styles.cameraBtn, { left: firstLeft }]}>
          {uploadingSlot === 1 ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : attachment1 ? (
            <>
              <Image
                key={attachment1.fileId || attachment1.uri}
                source={{ uri: attachment1.uri }}
                style={{ width: btnWidth, height: btnWidth, borderRadius: 10 }}
                resizeMode="cover"
              />
              <TouchableOpacity
                onPress={() => onRemoveAttachment?.(1)}
                style={{
                  position: "absolute",
                  top: -8,
                  right: -8,
                  backgroundColor: Colors.primary,
                  width: 20,
                  height: 20,
                  borderRadius: 11,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <FontAwesome name="close" size={12} color={Colors.white} />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              onPress={() => onAttach?.(1)}
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <CameraAddIc width={24} height={24} />
            </TouchableOpacity>
          )}
        </View>

        {/* Slot 2 */}
        <View style={[styles.cameraBtn, { left: secondLeft }]}>
          {uploadingSlot === 2 ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : attachment2 ? (
            <>
              <Image
                key={attachment2.fileId || attachment2.uri}
                source={{ uri: attachment2.uri }}
                style={{ width: btnWidth, height: btnWidth, borderRadius: 10 }}
                resizeMode="cover"
              />
              <TouchableOpacity
                onPress={() => onRemoveAttachment?.(2)}
                style={{
                  position: "absolute",
                  top: -8,
                  right: -8,
                  backgroundColor: Colors.primary,
                  width: 20,
                  height: 20,
                  borderRadius: 11,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <FontAwesome name="close" size={12} color={Colors.white} />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              onPress={() => onAttach?.(2)}
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <CameraAddIc width={24} height={24} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </>
  );
};

export default FeedbackTypeDesc;
