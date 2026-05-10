import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  Share,
  Animated,
  Easing,
  Dimensions,
  ImageBackground,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Clipboard from "expo-clipboard";
import Spacer from "../components/themedui/Spacer";

// Referral UI — fixes requested:
// 1) progress front now has proper borderRadius so ends are rounded
// 2) progress now represents TIME elapsed (starts at 0 when 24h begins)
// Milestone fills remain driven by referrals and animate separately.

const PRIMARY = "hsl(202, 75.5%, 60%)";
const ACCENT = "#10B981"; // green accent
const WINDOW = Dimensions.get("window");

const sampleReferrals = [
  { id: "1", name: "Ada", reward: "₦1,500", status: "Paid" },
  { id: "2", name: "Chidi", reward: "₦1,500", status: "Paid" },
  { id: "3", name: "Bisi", reward: "₦1,500", status: "Paid" },
  { id: "4", name: "Tunde", reward: "₦1,500", status: "Paid" },
];

const milestones = [
  { users: 2, amount: "₦2,000" },
  { users: 4, amount: "₦4,000" },
  { users: 6, amount: "₦10,000" },
];

const BACKGROUND_URI = require("../../assets/images/iconlist/airtime_airtel.png");

const TOTAL_SECONDS = 24 * 3600; // 24 hours window

function TimerChip({ seconds }) {
  const formatTime = (s) => {
    const h = Math.floor(s / 3600)
      .toString()
      .padStart(2, "0");
    const m = Math.floor((s % 3600) / 60)
      .toString()
      .padStart(2, "0");
    const sec = Math.floor(s % 60)
      .toString()
      .padStart(2, "0");
    return `${h}:${m}:${sec}`;
  };
  return (
    <View style={styles.timerChip}>
      <Ionicons name="time" size={16} color={PRIMARY} />
      <Text style={{ marginLeft: 8, fontWeight: "800", color: PRIMARY }}>
        {formatTime(seconds)}
      </Text>
    </View>
  );
}

export default function TestingScreen() {
  const [referrals, setReferrals] = useState(sampleReferrals);
  const [code] = useState("MONIES-8742");
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);

  // animated values for milestone fills & pulses
  const fillAnims = useRef(milestones.map(() => new Animated.Value(0))).current;
  const pulseAnims = useRef(
    milestones.map(() => new Animated.Value(1))
  ).current;

  useEffect(() => {
    const paid = referrals.filter((r) => r.status === "Paid").length;
    milestones.forEach((m, i) => {
      const prev = i === 0 ? 0 : milestones[i - 1].users;
      const need = m.users - prev;
      const got = Math.max(0, Math.min(need, paid - prev));
      const frac = need === 0 ? 0 : got / need;

      Animated.timing(fillAnims[i], {
        toValue: frac,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start(() => {
        if (frac === 1) {
          Animated.sequence([
            Animated.timing(pulseAnims[i], {
              toValue: 1.08,
              duration: 220,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnims[i], {
              toValue: 1,
              duration: 220,
              useNativeDriver: true,
            }),
          ]).start();
        }
      });
    });
  }, [referrals]);

  useEffect(() => {
    // countdown
    const t = setInterval(
      () => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)),
      1000
    );
    return () => clearInterval(t);
  }, []);

  const paidCount = referrals.filter((r) => r.status === "Paid").length;
  const GOAL = 6;

  // compute time-based progress (starts at 0 when the 24h window starts)
  const timeElapsed = TOTAL_SECONDS - secondsLeft;
  const timePct = Math.min(1, Math.max(0, timeElapsed / TOTAL_SECONDS));
  const pct = Math.round(timePct * 100); // percent shown under the time progress

  const nextMilestone = milestones.find((m) => m.users > paidCount);
  const usersToNext = nextMilestone
    ? Math.max(0, nextMilestone.users - paidCount)
    : 0;

  const inviteFriends = async () => {
    const link = `https://your-app.link/ref?code=${code}`;
    try {
      await Clipboard.setStringAsync(link);
    } catch (e) {}
    try {
      await Share.share({ message: `Join Moniesring — use my link: ${link}` });
    } catch (e) {
      Alert.alert("Share failed");
    }
  };

  const toggleNextPending = () => {
    setReferrals((prev) => {
      const next = [...prev];
      const idx = next.findIndex((p) => p.status === "Pending");
      if (idx >= 0) next[idx] = { ...next[idx], status: "Paid" };
      return next;
    });
  };

  const renderReferral = ({ item }) => (
    <View style={styles.refRow}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <View style={styles.miniCircle}>
          <Text style={{ color: "#fff", fontWeight: "700" }}>
            {item.name.charAt(0)}
          </Text>
        </View>
        <View style={{ marginLeft: 12 }}>
          <Text style={{ fontWeight: "800" }}>{item.name}</Text>
          <Text style={{ color: "#6b7280", marginTop: 4 }}>
            {item.reward} • {item.status}
          </Text>
        </View>
      </View>
      <Text
        style={[
          styles.refStatus,
          item.status === "Paid" ? { color: ACCENT } : { color: "#f59e0b" },
        ]}
      >
        {item.status}
      </Text>
    </View>
  );

  return (
    <ImageBackground
      source={BACKGROUND_URI}
      style={styles.background}
      imageStyle={{ opacity: 0.12 }}
    >
      <View style={styles.overlay}>
        <LinearGradient
          colors={["#ffffffee", "#ffffffee"]}
          style={styles.headerArea}
        >
          <View style={styles.topRow}>
            <View>
              <Text style={styles.title}>Invite & Earn</Text>
              <Text style={styles.subtitle}>
                Earn up to ₦10,000 — share with friends
              </Text>
            </View>
            <View style={styles.ticker}>
              <Text style={{ color: "#fff", fontWeight: "700" }}>Ranking</Text>
            </View>
          </View>

          <View style={styles.card}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <View>
                <Text style={{ color: "#374151", fontWeight: "700" }}>
                  My Cash:{" "}
                  <Text style={{ color: PRIMARY, fontWeight: "900" }}>
                    ₦{1988 + paidCount * 1500}
                  </Text>
                </Text>
                <Text style={{ color: "#6b7280", marginTop: 6 }}>
                  {usersToNext > 0
                    ? `Invite ${usersToNext} more to reach next tier`
                    : "You reached the top tier — nice!"}
                </Text>
              </View>
              <TouchableOpacity style={styles.withdraw}>
                <Text style={{ color: PRIMARY, fontWeight: "800" }}>
                  Withdraw
                </Text>
              </TouchableOpacity>
            </View>

            {/* MILESTONES: animated fills live here */}
            <View style={{ marginTop: 14 }}>
              <View style={styles.milestonesRow}>
                {milestones.map((m, i) => {
                  const fill = fillAnims[i].interpolate({
                    inputRange: [0, 1],
                    outputRange: ["0%", "100%"],
                  });
                  return (
                    <Animated.View
                      key={i}
                      style={[
                        styles.milestoneItem,
                        { transform: [{ scale: pulseAnims[i] }] },
                      ]}
                    >
                      <Text style={{ fontWeight: "800" }}>{m.amount}</Text>
                      <View style={styles.milestoneBarBg}>
                        <Animated.View
                          style={[
                            styles.milestoneBarFill,
                            { width: fill, backgroundColor: PRIMARY },
                          ]}
                        />
                      </View>
                      <Text style={{ color: "#6b7280", marginTop: 6 }}>
                        {m.users} users
                      </Text>
                    </Animated.View>
                  );
                })}
              </View>
            </View>

            <View style={{ marginTop: 14, alignItems: "center" }}>
              <View style={styles.centerInstruction}>
                <Text style={{ fontWeight: "800" }}>
                  Tap the invite button below to share your referral link
                </Text>
                <Text style={{ color: "#6b7280", marginTop: 6 }}>
                  The link will be copied to clipboard and the share sheet will
                  open.
                </Text>
              </View>

              <View style={{ marginTop: 12, width: "100%" }}>
                {/* TIME-BASED PROGRESS: starts at 0 when the 24h window begins */}
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressActive,
                      {
                        width: `${Math.round(timePct * 100)}%`,
                        borderTopRightRadius: 12,
                        borderBottomRightRadius: 12,
                      },
                    ]}
                  />
                </View>
                <View style={styles.progressMeta}>
                  <Text style={{ fontWeight: "900" }}>{pct}%</Text>
                  <TimerChip seconds={secondsLeft} />
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.listHeader}>
          <Text style={{ fontWeight: "900" }}>Recent referrals</Text>
          <Text style={{ color: PRIMARY, fontWeight: "800" }}>See all</Text>
        </View>

        <FlatList
          data={referrals}
          keyExtractor={(i) => i.id}
          renderItem={renderReferral}
          contentContainerStyle={{ padding: 18, paddingBottom: 160 }}
        />

        <View style={styles.footer}>
          <TouchableOpacity onPress={inviteFriends} style={styles.cta}>
            <Text style={styles.ctaText}>Invite friends — share link</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: { flex: 1, backgroundColor: "transparent" },
  headerArea: { paddingTop: 44, paddingHorizontal: 18, paddingBottom: 18 },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 22, fontWeight: "900", color: "#0b1226" },
  subtitle: { color: "#6b7280", marginTop: 6 },
  ticker: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
  },
  card: {
    marginTop: 12,
    backgroundColor: "#ffffffcc",
    borderRadius: 14,
    padding: 14,
    elevation: 6,
  },
  withdraw: {
    borderWidth: 1,
    borderColor: PRIMARY,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  milestonesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  milestoneItem: {
    flex: 1,
    marginRight: 8,
    padding: 6,
    backgroundColor: "transparent",
    borderRadius: 8,
  },
  milestoneBarBg: {
    height: 8,
    backgroundColor: "#fff",
    borderRadius: 8,
    overflow: "hidden",
    marginTop: 8,
  },
  milestoneBarFill: { height: 8 },
  centerInstruction: {
    padding: 12,
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
  },
  progressTrack: {
    height: 12,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginTop: 8,
    overflow: "hidden",
  },
  progressActive: { height: 12, backgroundColor: PRIMARY, borderRadius: 12 },
  progressMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  timerChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    elevation: 2,
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    marginTop: 18,
  },
  refRow: {
    backgroundColor: "#fbfbfd",
    padding: 14,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  miniCircle: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  refStatus: { fontWeight: "900" },
  footer: { position: "absolute", left: 18, right: 18, bottom: 18 },
  cta: {
    backgroundColor: PRIMARY,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  ctaText: { color: "#fff", fontWeight: "900" },
});
