import React, { useState, useEffect } from "react";
import { 
  View, Text, TextInput, TouchableOpacity, 
  StyleSheet, ScrollView, Alert, ActivityIndicator 
} from "react-native";
import * as Location from "expo-location"; // 1. Import Location
import API from "../../api/api.js";

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("donor"); // 2. Default Role
  const [coords, setCoords] = useState(null); // 3. Store Coords
  const [loading, setLoading] = useState(false);

  // 4. Get Location Automatically on Mount
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "We need location to find nearby help.");
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      setCoords({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    })();
  }, []);

  const handleRegister = async () => {
    if (!name || !phone || !bloodGroup || !password || !coords) {
      const msg = !coords ? "Waiting for location..." : "Please fill all required fields";
      return Alert.alert("Error", msg);
    }

    setLoading(true);
    try {
      await API.post("/auth/register", { 
        name, 
        phone, 
        email, 
        password, 
        role, // Send Role
        bloodGroup: bloodGroup.toUpperCase(),
        latitude: coords.latitude, // Send Location
        longitude: coords.longitude
      });

      Alert.alert("Success", "Account created successfully!", [
        { text: "Login Now", onPress: () => navigation.navigate("Login") }
      ]);
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Registration failed";
      Alert.alert("Error", errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Create Account 🩸</Text>
        
        {/* --- Role Selection --- */}
        <View style={styles.roleContainer}>
          <TouchableOpacity 
            style={[styles.roleBtn, role === "donor" && styles.roleBtnActive]} 
            onPress={() => setRole("donor")}
          >
            <Text style={[styles.roleText, role === "donor" && styles.roleTextActive]}>Donor</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.roleBtn, role === "recipient" && styles.roleBtnActive]} 
            onPress={() => setRole("recipient")}
          >
            <Text style={[styles.roleText, role === "recipient" && styles.roleTextActive]}>Recipient</Text>
          </TouchableOpacity>
        </View>

        <TextInput placeholder="Full Name" style={styles.input} value={name} onChangeText={setName} />
        <TextInput placeholder="Phone Number" style={styles.input} keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
        <TextInput placeholder="Email (Optional)" style={styles.input} value={email} onChangeText={setEmail} />
        <TextInput placeholder="Blood Group (e.g. O+)" style={styles.input} autoCapitalize="characters" value={bloodGroup} onChangeText={setBloodGroup} />
        <TextInput placeholder="Password" secureTextEntry style={styles.input} value={password} onChangeText={setPassword} />

        {/* Location Status Indicator */}
        <Text style={styles.locationLabel}>
          {coords ? "📍 Location Captured" : "⏳ Getting Location..."}
        </Text>

        <TouchableOpacity 
          style={[styles.button, (loading || !coords) && { opacity: 0.7 }]} 
          onPress={handleRegister}
          disabled={loading || !coords}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>REGISTER</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.linkText}>Already have an account? <Text style={styles.boldText}>Login</Text></Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: "#f5f5f5", justifyContent: "center", padding: 20 },
  card: { backgroundColor: "#fff", padding: 20, borderRadius: 20, elevation: 5 },
  title: { fontSize: 24, fontWeight: "bold", textAlign: "center", color: "#c62828", marginBottom: 20 },
  roleContainer: { flexDirection: "row", marginBottom: 20, backgroundColor: "#f0f0f0", borderRadius: 10, padding: 5 },
  roleBtn: { flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: 8 },
  roleBtnActive: { backgroundColor: "#c62828" },
  roleText: { color: "#666", fontWeight: "bold" },
  roleTextActive: { color: "#fff" },
  input: { backgroundColor: "#f9f9f9", borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 12, marginBottom: 15 },
  locationLabel: { textAlign: "center", fontSize: 12, color: "#888", marginBottom: 10 },
  button: { backgroundColor: "#c62828", padding: 15, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  linkText: { textAlign: "center", marginTop: 20, color: "#666" },
  boldText: { color: "#c62828", fontWeight: "bold" }
});