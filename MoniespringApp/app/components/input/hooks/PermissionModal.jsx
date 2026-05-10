// PermissionModal.js
import React from "react";
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";

export default function PermissionModal({
  visible,
  title = "Permission required",
  message = "This feature requires access to your contacts. Open settings to enable?",
  onCancel = () => {},
  onOpenSettings = () => {},
}) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.box}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.actions}>
            <Pressable style={styles.btn} onPress={onCancel}>
              <Text style={styles.btnText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[styles.btn, styles.primary]}
              onPress={onOpenSettings}
            >
              <Text style={[styles.btnText, styles.primaryText]}>
                Open settings
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  box: {
    width: "86%",
    backgroundColor: "white",
    padding: 18,
    borderRadius: 12,
  },
  title: { fontSize: 16, fontWeight: "700", marginBottom: 6 },
  message: { fontSize: 14, marginBottom: 14, color: "#444" },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: 8 },
  btn: { paddingHorizontal: 12, paddingVertical: 8 },
  btnText: { fontSize: 14, color: "#333" },
  primary: { backgroundColor: "transparent" },
  primaryText: { color: "#0b6cff", fontWeight: "700" },
});
