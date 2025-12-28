import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  SafeAreaView,
} from "react-native";
import { useAuth } from "../../context/AuthContext";

export default function HomeScreen({ navigation }) {
  const { user } = useAuth(); // Real user data from backend

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#c62828" />

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* --- Header Section --- */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Hello, 👋</Text>
            <Text style={styles.userName}>{user?.name || "Life Saver"}</Text>
          </View>
          <TouchableOpacity
            style={styles.profileCircle}
            onPress={() => navigation.navigate("Profile")}
          >
            <Text style={styles.profileLetter}>
              {user?.name?.charAt(0) || "U"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* --- Stats Section --- */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Blood Type</Text>
            <Text style={styles.statValue}>{user?.bloodGroup || "--"}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Status</Text>
            <Text
              style={[styles.statValue, { color: "#2ecc71", fontSize: 16 }]}
            >
              {user?.availabilityStatus || "Available"}
            </Text>
          </View>
        </View>

        {/* --- Emergency Section --- */}
        <View style={styles.sosContainer}>
          <Text style={styles.sectionTitle}>Need Blood Urgently?</Text>
          <TouchableOpacity
            style={styles.sosButton}
            activeOpacity={0.8}
            onPress={() => navigation.navigate("CreateSOS")}
          >
            <View style={styles.sosInner}>
              <Text style={styles.sosEmoji}>🚨</Text>
              <Text style={styles.sosText}>CREATE EMERGENCY SOS</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* --- Quick Actions Grid --- */}
        <Text style={[styles.sectionTitle, { marginLeft: 20, marginTop: 10 }]}>
          Quick Actions
        </Text>
        <View style={styles.gridContainer}>
          <MenuButton
            title="Eligibility"
            subtitle="Can I donate?"
            icon="📋"
            onPress={() => navigation.navigate("Eligibility")}
          />
          <MenuButton
            title="History"
            subtitle="My donations"
            icon="⏳"
            onPress={() => navigation.navigate("DonationHistory")}
          />
          <MenuButton
            title="Health"
            subtitle="Donor tips"
            icon="❤️"
            onPress={() => {}}
          />

          {/* Yahan humne navigation trigger add kar diya hai */}
          <MenuButton
            title="Find Donors"
            subtitle="Nearby map"
            icon="📍"
            onPress={() =>
              navigation.navigate("MapScreen", {
                bloodGroup: user?.bloodGroup || "O+",
              })
            }
          />
        </View>

        {/* --- Information Banner --- */}
        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>Did you know?</Text>
          <Text style={styles.bannerText}>
            One single donation can save up to three lives. Your contribution
            matters!
          </Text>
        </View>
        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// Reusable Menu Button Component
function MenuButton({ title, subtitle, icon, onPress }) {
  return (
    <TouchableOpacity style={styles.menuBox} onPress={onPress}>
      <Text style={styles.menuIcon}>{icon}</Text>
      <Text style={styles.menuTitle}>{title}</Text>
      <Text style={styles.menuSubtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#c62828" },
  container: { flex: 1, backgroundColor: "#f8f9fa" },

  header: {
    backgroundColor: "#c62828",
    paddingHorizontal: 20,
    paddingBottom: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  welcomeText: { color: "#ffcdd2", fontSize: 16 },
  userName: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  profileCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#fff",
  },
  profileLetter: { color: "#fff", fontSize: 20, fontWeight: "bold" },

  statsRow: {
    flexDirection: "row",
    marginTop: -25,
    marginHorizontal: 20,
    justifyContent: "space-between",
  },
  statCard: {
    backgroundColor: "#fff",
    width: "47%",
    padding: 20,
    borderRadius: 15,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    alignItems: "center",
  },
  statLabel: { color: "#888", fontSize: 12, marginBottom: 5 },
  statValue: { fontSize: 22, fontWeight: "bold", color: "#2c3e50" },

  sosContainer: { padding: 20, marginTop: 10 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  sosButton: {
    backgroundColor: "#c62828",
    borderRadius: 20,
    padding: 20,
    elevation: 8,
    shadowColor: "#c62828",
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  sosInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  sosEmoji: { fontSize: 24, marginRight: 10 },
  sosText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 1,
  },

  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 10,
    justifyContent: "space-around",
  },
  menuBox: {
    backgroundColor: "#fff",
    width: "44%",
    padding: 20,
    borderRadius: 20,
    marginBottom: 15,
    elevation: 3,
    alignItems: "center",
  },
  menuIcon: { fontSize: 30, marginBottom: 10 },
  menuTitle: { fontSize: 16, fontWeight: "bold", color: "#333" },
  menuSubtitle: { fontSize: 11, color: "#888", marginTop: 2 },

  banner: {
    margin: 20,
    padding: 20,
    backgroundColor: "#e3f2fd",
    borderRadius: 20,
    borderLeftWidth: 5,
    borderLeftColor: "#2196f3",
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0d47a1",
    marginBottom: 5,
  },
  bannerText: { fontSize: 13, color: "#1565c0", lineHeight: 18 },
});
