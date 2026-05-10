import * as Contacts from "expo-contacts";
import { Alert, Linking, Platform } from "react-native";

export async function presentContactPicker({
  openSettingsIfDenied = true,
} = {}) {
  if (Platform.OS === "web") {
    return { ok: false, error: "web_unsupported" };
  }

  const perm = await Contacts.requestPermissionsAsync();
  if (perm.status !== "granted") {
    if (openSettingsIfDenied) {
      Alert.alert(
        "Contacts permission required",
        "Open settings to enable Contacts access?",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open settings", onPress: () => Linking.openSettings() },
        ],
        { cancelable: true }
      );
    }
    return { ok: false, denied: true, status: perm.status };
  }

  try {
    if (typeof Contacts.presentContactPickerAsync === "function") {
      const contact = await Contacts.presentContactPickerAsync();
      if (!contact) return { ok: true, contacts: [], message: "no_selection" };

      const name =
        contact?.name ||
        [contact?.firstName, contact?.middleName, contact?.lastName]
          .filter(Boolean)
          .join(" ") ||
        "";

      const phones = contact?.phoneNumbers ?? [];
      const phoneObj = phones[0];
      const rawPhone = phoneObj?.number ?? null;
      const phone = rawPhone ? String(rawPhone).replace(/[^\d+]/g, "") : null;

      return {
        ok: true,
        contacts: [{ name, phone, raw: contact }],
        picked: true,
      };
    } else {
      // fallback - return list
      const { data } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Image],
        pageSize: 200,
        sort: Contacts.SortTypes.FirstName,
      });
      const filtered = (data || []).filter(
        (c) => Array.isArray(c.phoneNumbers) && c.phoneNumbers.length > 0
      );
      const mapped = filtered.map((c) => {
        const rawPhone = c.phoneNumbers?.[0]?.number ?? null;
        const phone = rawPhone ? String(rawPhone).replace(/[^\d+]/g, "") : null;
        return {
          name: c.name ?? [c.firstName, c.lastName].filter(Boolean).join(" "),
          phone,
          raw: c,
        };
      });
      return { ok: true, contacts: mapped, fallback: true };
    }
  } catch (err) {
    console.error("presentContactPicker error:", err);
    return { ok: false, error: err?.message || String(err) };
  }
}

/* ----- keep (or re-add) other existing helpers you had ----- */

export async function beneficiaryPress(opts = {}) {
  // earlier implementation or call into presentContactPicker for compatibility
  return presentContactPicker(opts);
}

export async function requestContactsPermission() {
  try {
    const { status } = await Contacts.getPermissionsAsync();
    if (status === "granted") return { granted: true, status };
    const req = await Contacts.requestPermissionsAsync();
    return { granted: req.status === "granted", status: req.status };
  } catch (err) {
    console.warn("requestContactsPermission error:", err);
    return { granted: false, status: "error" };
  }
}

function openAppSettings() {
  if (Platform.OS === "ios" || Platform.OS === "android") {
    return Linking.openSettings();
  }
  return Promise.resolve();
}

function formatContactForInput(contact) {
  const name =
    contact?.name ||
    [contact?.firstName, contact?.middleName, contact?.lastName]
      .filter(Boolean)
      .join(" ") ||
    "";
  const phones = contact?.phoneNumbers ?? [];
  const phoneObj =
    phones.find((p) => /mobile|cell|main/i.test(String(p.label || ""))) ||
    phones[0];
  const rawPhone = phoneObj?.number ?? null;
  const phone = rawPhone ? String(rawPhone).replace(/[^\d+]/g, "") : null;
  return { name, phone, raw: contact };
}


const ContactPickerService = {
  presentContactPicker,
  beneficiaryPress,
  requestContactsPermission,
  openAppSettings,
  formatContactForInput,
};

export default ContactPickerService;
