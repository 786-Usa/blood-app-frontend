import React, { useState, useEffect } from "react";
import { 
  View, Text, TextInput, TouchableOpacity, 
  StyleSheet, ActivityIndicator, Alert 
} from "react-native";
import * as Location from "expo-location"; // 1. Import Location
import { useAuth } from "../../context/AuthContext";

export default function LoginScreen({ navigation }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [coords, setCoords] = useState(null); // 2. Store Coords
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();

  // 3. Get Location on Screen Load
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Required", "Please enable location to find nearby donors.");
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      setCoords({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    })();
  }, []);

  const handleLogin = async () => {
    if (!phone || !password) {
      return Alert.alert("Error", "Please fill in all fields");
    }

    // Check if location is ready
    if (!coords) {
      return Alert.alert("Wait", "Fetching your current location... Please try in a second.");
    }

    setIsSubmitting(true);
    try {
      // 4. Pass coords to login function
      await login(phone, password, coords.latitude, coords.longitude);
    } catch (err) {
      console.log(err);
      console.log("Login Error:", err.response?.data);
      const errorMsg = err.response?.data?.message || "Login failed.";
      Alert.alert("Login Failed", errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.logo}>🩸 LifeStream</Text>
        <Text style={styles.subtitle}>Login to save lives</Text>

        <TextInput
          placeholder="Phone Number"
          style={styles.input}
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
          placeholderTextColor="#999"
        />

        <TextInput
          placeholder="Password"
          style={styles.input}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          placeholderTextColor="#999"
        />

        {/* Location Status Message */}
        {!coords && (
          <Text style={styles.locStatus}>⏳ Accessing location...</Text>
        )}

        <TouchableOpacity 
          style={[styles.button, (isSubmitting || !coords) && styles.disabledBtn]} 
          onPress={handleLogin}
          disabled={isSubmitting || !coords}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>LOGIN</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Register")}>
          <Text style={styles.linkText}>
            Don't have an account? <Text style={styles.boldText}>Register</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5", justifyContent: "center", padding: 20 },
  card: { backgroundColor: "#fff", padding: 25, borderRadius: 20, elevation: 5 },
  logo: { fontSize: 32, fontWeight: "bold", textAlign: "center", color: "#c62828", marginBottom: 5 },
  subtitle: { textAlign: "center", color: "#666", marginBottom: 30 },
  input: {
    backgroundColor: "#f9f9f9", borderWidth: 1, borderColor: "#ddd",
    borderRadius: 12, padding: 15, marginBottom: 15, fontSize: 16, color: "#333"
  },
  locStatus: { textAlign: 'center', color: '#888', fontSize: 12, marginBottom: 10 },
  button: { backgroundColor: "#c62828", padding: 18, borderRadius: 12, alignItems: "center", marginTop: 10 },
  disabledBtn: { backgroundColor: "#e57373" },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  linkText: { textAlign: "center", marginTop: 20, color: "#666" },
  boldText: { color: "#c62828", fontWeight: "bold" }
});