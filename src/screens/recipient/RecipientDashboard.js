import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";

export default function RecipientDashboard({ navigation }) {
  const { user, logout } = useAuth();
  const firstName = user?.name ? user.name.split(" ")[0] : "User";

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="light-content" backgroundColor="#c62828" />

      {/* ===== HEADER ===== */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>Find Hope 🩸</Text>
          <Text style={styles.welcome}>Welcome, {firstName}</Text>
        </View>

        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <MaterialCommunityIcons name="logout" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* ===== SOS CARD ===== */}
      <View style={styles.sosWrapper}>
        <TouchableOpacity
          style={styles.sosCard}
          activeOpacity={0.85}
          onPress={() => navigation.navigate("CreateSOS")}
        >
          <View style={styles.sosIcon}>
            <FontAwesome5 name="exclamation-triangle" size={26} color="#fff" />
          </View>
          <Text style={styles.sosTitle}>Emergency SOS</Text>
          <Text style={styles.sosSubtitle}>
            Tap to notify nearby donors instantly
          </Text>
        </TouchableOpacity>
      </View>

      {/* ===== QUICK ACTIONS ===== */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.grid}>
        {[
          { label: "Nearby Donors", icon: "map-marker-radius", screen: "MapScreen" },
          { label: "My Requests", icon: "clipboard-list", screen: "SOSStatus" },
          { label: "Profile", icon: "account", screen: "Profile" },
          { label: "Hospitals", icon: "hospital-building", screen: "Hospitals" },
        ].map((item, i) => (
          <TouchableOpacity
            key={i}
            style={styles.gridItem}
            onPress={() => navigation.navigate(item.screen)}
          >
            <MaterialCommunityIcons
              name={item.icon}
              size={26}
              color="#c62828"
            />
            <Text style={styles.gridText}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ===== ACTIVE REQUEST ===== */}
      <Text style={styles.sectionTitle}>Active Request</Text>
      <View style={styles.emptyCard}>
        <MaterialCommunityIcons
          name="truck-fast-outline"
          size={40}
          color="#ccc"
        />
        <Text style={styles.emptyText}>No active SOS right now</Text>
      </View>

      {/* ===== TIPS ===== */}
      <Text style={styles.sectionTitle}>Health Tips</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {[
          "Drink plenty of water",
          "Eat iron-rich food",
          "Rest properly after donation",
        ].map((tip, i) => (
          <View key={i} style={styles.tipCard}>
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },

  header: {
    backgroundColor: "#c62828",
    padding: 24,
    paddingTop: 60,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: { color: "#fff", fontSize: 26, fontWeight: "bold" },
  welcome: { color: "#ffdada", marginTop: 4 },

  logoutBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: 10,
    borderRadius: 12,
  },

  sosWrapper: { padding: 20, marginTop: -40 },
  sosCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 30,
    alignItems: "center",
    elevation: 10,
  },
  sosIcon: {
    backgroundColor: "#c62828",
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  sosTitle: { fontSize: 20, fontWeight: "bold", color: "#c62828" },
  sosSubtitle: { color: "#555", marginTop: 6, textAlign: "center" },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginHorizontal: 20,
    marginTop: 25,
    marginBottom: 10,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
  },
  gridItem: {
    width: "42%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 18,
    alignItems: "center",
    marginBottom: 15,
    elevation: 3,
  },
  gridText: { marginTop: 8, fontWeight: "600", color: "#333" },

  emptyCard: {
    backgroundColor: "#fff",
    margin: 20,
    padding: 30,
    borderRadius: 20,
    alignItems: "center",
  },
  emptyText: { marginTop: 10, color: "#777" },

  tipCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    marginLeft: 15,
    elevation: 2,
  },
  tipText: { color: "#444" },
});

// export default RecipientDashboard;