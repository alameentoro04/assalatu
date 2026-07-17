import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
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

import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "./firebaseConfig";

// The exact text encoded in the venue's printed/displayed QR code.
// Generate one at e.g. https://www.qr-code-generator.com with this value.
const EXPECTED_QR_VALUE = "NASFAT-GRAYS-THURROCK-ASALATU";

function todayKey() {
  // Local-date key, e.g. "2026-07-15" — keeps one attendance record per member per day.
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function Scanner() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [saving, setSaving] = useState(false);
  const lockedRef = useRef(false); // guards against multiple scan callbacks firing in a row

  const goBack = (scanned) => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/blahblah");
    }
    if (scanned) {
      // Ensure blahblah picks up the checked-in state even if we used router.back()
      router.setParams?.({ scanned: "true" });
    }
  };

  const handleBarcodeScanned = async ({ data }) => {
    if (lockedRef.current) return;
    lockedRef.current = true;

    const user = auth.currentUser;
    if (!user) {
      Alert.alert("Not signed in", "Please log in again before checking in.", [
        { text: "OK", onPress: () => router.replace("/") },
      ]);
      return;
    }

    if (data !== EXPECTED_QR_VALUE) {
      Alert.alert(
        "Invalid QR Code",
        "That code doesn't match this branch's attendance code.",
        [
          {
            text: "Try Again",
            onPress: () => {
              lockedRef.current = false;
            },
          },
        ]
      );
      return;
    }

    setSaving(true);
    try {
      const dateKey = todayKey();
      const attendanceRef = doc(db, "attendance", `${user.uid}_${dateKey}`);

      const existing = await getDoc(attendanceRef);
      if (existing.exists()) {
        Alert.alert(
          "Already checked in",
          "You're already marked present for today."
        );
        goBack(true);
        return;
      }

      // Pull profile details so the attendance record is self-contained,
      // matching what blahblah.jsx reads from users/{uid}.
      let fullName = user.displayName || "Member";
      let memberId = "N/A";
      try {
        const userSnap = await getDoc(doc(db, "users", user.uid));
        if (userSnap.exists()) {
          fullName = userSnap.data()?.fullName || fullName;
          memberId = userSnap.data()?.memberId || memberId;
        }
      } catch {
        // Non-fatal — proceed with fallback name/ID.
      }

      await setDoc(attendanceRef, {
        uid: user.uid,
        fullName,
        memberId,
        date: dateKey,
        qrData: data,
        program: "Asalatu Program",
        branch: "Grays Thurrock Branch",
        checkedInAt: serverTimestamp(),
      });

      goBack(true);
    } catch (e) {
      Alert.alert(
        "Check-in failed",
        e?.message || "Something went wrong. Please try again."
      );
      lockedRef.current = false;
    } finally {
      setSaving(false);
    }
  };

  if (!permission) {
    // Permissions are still loading.
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color="#FFF" size="large" />
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.center}>
        <StatusBar barStyle="light-content" backgroundColor="#006B3C" />
        <Ionicons name="camera-outline" size={56} color="#A7F3D0" />
        <Text style={styles.permissionTitle}>Camera Access Needed</Text>
        <Text style={styles.permissionSub}>
          We need camera access to scan the check-in QR code.
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={requestPermission}
        >
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{ marginTop: 16 }}
          onPress={() => goBack(false)}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={saving ? undefined : handleBarcodeScanned}
      />

      {/* Overlay */}
      <SafeAreaView style={styles.overlay}>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => goBack(false)}
          >
            <Ionicons name="close" size={26} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.title}>Scan Check-In Code</Text>
          <View style={{ width: 42 }} />
        </View>

        <View style={styles.frameWrap}>
          <View style={styles.frame} />
          <Text style={styles.hint}>
            {saving
              ? "Marking you present..."
              : "Align the QR code within the frame"}
          </Text>
          {saving && (
            <ActivityIndicator color="#FFF" style={{ marginTop: 14 }} />
          )}
        </View>

        <View style={{ height: 60 }} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  center: {
    flex: 1,
    backgroundColor: "#0B2A1E",
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },
  permissionTitle: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "800",
    marginTop: 16,
    textAlign: "center",
  },
  permissionSub: {
    color: "#CDE7DB",
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
  },
  permissionButton: {
    backgroundColor: "#006B3C",
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
    marginTop: 24,
  },
  permissionButtonText: { color: "#FFF", fontWeight: "800", fontSize: 15 },
  cancelText: { color: "#A7F3D0", fontWeight: "600" },
  overlay: {
    flex: 1,
    justifyContent: "space-between",
    backgroundColor: "rgba(0,0,0,0.15)",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  closeButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  title: { color: "#FFF", fontSize: 16, fontWeight: "700" },
  frameWrap: { alignItems: "center", justifyContent: "center" },
  frame: {
    width: 250,
    height: 250,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: "#00E38A",
    backgroundColor: "transparent",
  },
  hint: { color: "#FFF", marginTop: 20, fontSize: 14, fontWeight: "600" },
});
