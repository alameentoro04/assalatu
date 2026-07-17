import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// REAL FIREBASE IMPORTS
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebaseConfig";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter both email and password.");
      return;
    }

    setAuthLoading(true);
    try {
      // Authenticate with Firebase
      await signInWithEmailAndPassword(auth, email, password);
      console.log("Login successful!");
      // Success: Redirect to blahblah screen (Home)
      router.replace("/blahblah");
    } catch (error: any) {
      Alert.alert("Login Failed", error.message);
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#006B3C" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.orgTitle}>NASFAT</Text>
          <Text style={styles.branchTitle}>Member Login</Text>
        </View>

        <View style={styles.authCard}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#94A3B8"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#94A3B8"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity
            style={styles.authButton}
            onPress={handleLogin}
            disabled={authLoading}
          >
            {authLoading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.authButtonText}>LOGIN</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push("/explore")}>
            <Text style={styles.authSwitch}>
              Don't have an account? Register
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B2A1E" },
  scrollContent: { padding: 18, flexGrow: 1, justifyContent: "center" },
  header: { marginBottom: 30, alignItems: "center" },
  orgTitle: { color: "#FFFFFF", fontSize: 28, fontWeight: "900" },
  branchTitle: { color: "#CDE7DB", fontSize: 16, fontWeight: "600" },
  authCard: {
    backgroundColor: "#0F3B2B",
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  input: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 12,
    padding: 15,
    color: "#FFFFFF",
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  authButton: {
    backgroundColor: "#006B3C",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  authButtonText: { color: "#FFFFFF", fontWeight: "900", fontSize: 16 },
  authSwitch: {
    color: "#CDE7DB",
    textAlign: "center",
    marginTop: 20,
    fontWeight: "600",
  },
});
