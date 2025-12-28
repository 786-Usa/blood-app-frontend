import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import * as Location from "expo-location";
import API from "../../api/api";
import socket from "../../utils/socket";
import { useAuth } from "../../context/AuthContext";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const URGENCY = ["normal", "high", "critical"];

export default function CreateSOSScreen({ navigation }) {
  const { user } = useAuth();
  const [hospital, setHospital] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [units, setUnits] = useState("");
  const [urgencyLevel, setUrgencyLevel] = useState("high");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    if (!hospital || !bloodGroup || !units) {
      Alert.alert("Missing info", "All required fields must be filled");
      return false;
    }
    if (Number(units) <= 0) {
      Alert.alert("Invalid units", "Units must be greater than zero");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setLoading(true);

      // 📍 Location permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied", "Location access is required");
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const latitude = parseFloat(location.coords.latitude);
      const longitude = parseFloat(location.coords.longitude);

      const payload = {
        hospital,
        bloodGroup,
        units: Number(units),
        urgencyLevel,
        notes,
        location: {
          type: "Point",
          coordinates: [longitude, latitude],
        },
      };

     const res = await API.post("/request/sos", payload);
      
      const idToSend = res.data.requestId || res.data._id;

      if (idToSend) {
        // DEV DEBUG: Emit socket event locally to help test donor-side listeners.
        // Remove this in production; backend should broadcast to donors.
        try {
          const payloadToEmit = {
            requestId: idToSend,
            hospital,
            bloodGroup,
            units: Number(units),
            urgencyLevel,
            location: payload.location,
            senderId: user?._id,
          };
          socket.emit("new-sos", payloadToEmit);
          // also emit some alternative names that server might use
          ["sos", "sos-alert", "newSOS"].forEach((ev) => socket.emit(ev, payloadToEmit));
          console.log("DEV: emitted local socket SOS events", payloadToEmit);
        } catch (e) {
          console.warn("DEV: socket emit failed", e.message || e);
        }

        // ✅ Don't replace here immediately. Show Alert first.
        Alert.alert("SOS Sent", "Nearby donors have been notified", [
          {
            text: "OK",
            onPress: () =>
             navigation.replace("SOSStatus", { requestId: idToSend }),
          },
        ]);
      } else {
        Alert.alert("Error", "Server did not return a Request ID");
      }
    } catch (error) {
      console.error("Create SOS Error:", error.response?.data || error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to create SOS"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Emergency Blood Request</Text>

      <Input label="Hospital Name*" value={hospital} setValue={setHospital} />

      <Text style={styles.label}>Blood Group*</Text>
      <View style={styles.row}>
        {BLOOD_GROUPS.map((bg) => (
          <Chip
            key={bg}
            label={bg}
            active={bloodGroup === bg}
            onPress={() => setBloodGroup(bg)}
          />
        ))}
      </View>

      <Input
        label="Units Required*"
        value={units}
        setValue={setUnits}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Urgency</Text>
      <View style={styles.row}>
        {URGENCY.map((level) => (
          <Chip
            key={level}
            label={level.toUpperCase()}
            active={urgencyLevel === level}
            onPress={() => setUrgencyLevel(level)}
          />
        ))}
      </View>

      <Input
        label="Additional Notes (optional)"
        value={notes}
        setValue={setNotes}
        multiline
      />

      <TouchableOpacity
        style={[styles.submitBtn, loading && { opacity: 0.7 }]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitText}>SEND SOS</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

/* ---------- Reusable Components ---------- */

function Input({ label, value, setValue, ...props }) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={setValue}
        {...props}
      />
    </View>
  );
}

function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

/* ---------- Styles ---------- */

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f5f7fa" },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#c62828",
    marginBottom: 20,
  },
  inputGroup: { marginBottom: 15 },
  label: { fontWeight: "600", marginBottom: 6 },
  input: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    elevation: 2,
  },
  row: { flexDirection: "row", flexWrap: "wrap", marginBottom: 15 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: "#eee",
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  chipActive: { backgroundColor: "#c62828" },
  chipText: { fontWeight: "600", color: "#333" },
  chipTextActive: { color: "#fff" },
  submitBtn: {
    backgroundColor: "#c62828",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  submitText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
