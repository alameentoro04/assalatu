import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebaseConfig"; // ✅ same folder

export default function Blahblah() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [checkedIn, setCheckedIn] = useState(false);

  const [profileLoading, setProfileLoading] = useState(true);
  const [fullName, setFullName] = useState("Member");
  const [initials, setInitials] = useState("--");
  const [memberId, setMemberId] = useState("N/A");

  // ✅ Reliable: wait until Firebase confirms the logged-in user
  useEffect(() => {
  const unsub = onAuthStateChanged(auth, async (user) => {
    if (!user) {
      setProfileLoading(false);
      return;
    }

    try {
      setProfileLoading(true);

      const snap = await getDoc(doc(db, "users", user.uid));

      const nameFromDb = snap.exists() ? String(snap.data()?.fullName || "").trim() : "";
      const nameFromAuth = String(user.displayName || "").trim();

      const finalName = nameFromDb || nameFromAuth || "Member";
      setFullName(finalName);

      const parts = finalName.split(" ").filter(Boolean);
      const i =
        ((parts[0]?.[0] || "") + (parts[1]?.[0] || parts[0]?.[1] || "")).toUpperCase();
      setInitials(i || "--");

      if (snap.exists() && snap.data()?.memberId) {
        setMemberId(String(snap.data().memberId));
      } else {
        setMemberId("N/A");
      }
    } catch (e) {
      const fallbackName = String(user.displayName || "Member").trim();
      setFullName(fallbackName);

      const parts = fallbackName.split(" ").filter(Boolean);
      const i =
        ((parts[0]?.[0] || "") + (parts[1]?.[0] || parts[0]?.[1] || "")).toUpperCase();
      setInitials(i || "--");
    } finally {
      setProfileLoading(false);
    }
  });

  return () => unsub();
}, []);


  const handleCheckIn = () => {
  router.push("/scanner");
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // onAuthStateChanged will redirect to "/"
    } catch (e) {
      Alert.alert("Logout failed", e?.message || "Something went wrong.");
    }
  };

  const params = useLocalSearchParams();

  useEffect(() => {
    if (params?.scanned === 'true') {
      setCheckedIn(true);
  }
}, [params]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#006B3C" />

      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.orgTitle}>NASFAT</Text>
          <Text style={styles.branchTitle}>Grays Thurrock Branch</Text>
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          style={styles.profileIcon}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={20} color="#006B3C" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* DATE DISPLAY */}
        <View style={styles.dateContainer}>
          <Text style={styles.dateText}>Asalatu Attendance</Text>
          <Text style={styles.programText}>Asalatu Program</Text>
        </View>

        {/* MEMBER CARD */}
        <View style={styles.idCard}>
          <View style={styles.idHeader}>
            <Text style={styles.idLabel}>MEMBER</Text>
            <Text style={styles.idValue}>{memberId}</Text>
          </View>

          <View style={styles.userInfo}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {profileLoading ? "..." : initials}
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>
                {profileLoading ? "Loading..." : fullName}
              </Text>
              <Text style={styles.userRole}>Active Member</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Attendance</Text>
              <Text style={styles.statValue}>85%</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Streak</Text>
              <Text style={styles.statValue}>4 Wks</Text>
            </View>
          </View>
        </View>

        {/* ACTION */}
        <View style={styles.actionContainer}>
          {checkedIn ? (
            <View style={styles.successBox}>
              <Ionicons name="checkmark-circle" size={64} color="#006B3C" />
              <Text style={styles.successTitle}>Jazakallahu Khairan</Text>
              <Text style={styles.successSub}>You are marked present.</Text>

              <TouchableOpacity
                onPress={() => setCheckedIn(false)}
                style={{ marginTop: 12 }}
              >
                <Text style={{ color: "#64748B", fontWeight: "700" }}>
                  Reset (testing)
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.checkInButton, loading && { opacity: 0.85 }]}
              onPress={handleCheckIn}
              activeOpacity={0.8}
              disabled={loading || profileLoading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" size="large" />
              ) : (
                <>
                  <Ionicons
                    name="location-sharp"
                    size={28}
                    color="#FFF"
                    style={{ marginRight: 10 }}
                  />
                  <Text style={styles.buttonText}>
                    {profileLoading ? "LOADING..." : "CHECK IN NOW"}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: {
    backgroundColor: "#006B3C",
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 30,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomRightRadius: 24,
    borderBottomLeftRadius: 24,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  orgTitle: { color: "#FFFFFF", fontSize: 22, fontWeight: "800", letterSpacing: 1 },
  branchTitle: { color: "#A7F3D0", fontSize: 14, fontWeight: "500" },
  profileIcon: { backgroundColor: "#FFF", padding: 8, borderRadius: 20 },
  content: { padding: 20, marginTop: -20 },
  dateContainer: { marginBottom: 20, alignItems: "center" },
  dateText: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  programText: { fontSize: 18, color: "#1E293B", fontWeight: "bold", marginTop: 4 },
  idCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  idHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  idLabel: { fontSize: 12, color: "#94A3B8", fontWeight: "700" },
  idValue: { fontSize: 14, color: "#006B3C", fontWeight: "bold", fontFamily: "monospace" },
  userInfo: { flexDirection: "row", alignItems: "center" },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#DCFCE7",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  avatarText: { fontSize: 22, fontWeight: "bold", color: "#166534" },
  userName: { fontSize: 20, fontWeight: "bold", color: "#1E293B" },
  userRole: { fontSize: 14, color: "#64748B" },
  divider: { height: 1, backgroundColor: "#E2E8F0", marginVertical: 16 },
  statsRow: { flexDirection: "row", justifyContent: "space-around" },
  stat: { alignItems: "center" },
  statLabel: { fontSize: 12, color: "#64748B", marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: "bold", color: "#1E293B" },
  actionContainer: { alignItems: "center", marginTop: 10 },
  checkInButton: {
    backgroundColor: "#006B3C",
    width: "100%",
    paddingVertical: 18,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#006B3C",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  buttonText: { color: "#FFF", fontSize: 18, fontWeight: "bold", letterSpacing: 0.5 },
  successBox: { alignItems: "center", padding: 20 },
  successTitle: { fontSize: 22, fontWeight: "bold", color: "#006B3C", marginTop: 10 },
  successSub: { fontSize: 16, color: "#64748B", marginTop: 4 },
});
