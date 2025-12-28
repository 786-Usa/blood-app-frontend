import React, { useState , useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Dimensions,
  StatusBar,
} from "react-native";
import {
  Ionicons,
  FontAwesome5,
  MaterialCommunityIcons,
  Octicons,
} from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import socket from "../../utils/socket";

const { width } = Dimensions.get("window");

export default function DonorDashboard({ navigation }) {
  const { user, logout } = useAuth();
  const [isOnline, setIsOnline] = useState(true);

  // Donor side par (e.g., Dashboard.js)
  useEffect(() => {
  if (user?._id) {
    socket.emit("join", user._id);
  }

  return () => {
    socket.off("connect");
  };
}, [user]);


  return (
    <ScrollView
      style={styles.container}
      bounces={false}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar barStyle="light-content" />

      {/* --- 1. PREMIUM HEADER --- */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerHeadline}>Life Saver 🩸</Text>
            <Text style={styles.headerSub}>
              Ready to save a life, {user?.name.split(" ")[0]}?
            </Text>
          </View>
          <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
            <Octicons name="sign-out" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Impact Quick Stats */}
        <View style={styles.quickStatsRow}>
          <View style={styles.qStat}>
            <Text style={styles.qStatNum}>03</Text>
            <Text style={styles.qStatLabel}>Saved</Text>
          </View>
          <View style={styles.qStatDivider} />
          <View style={styles.qStat}>
            <Text style={styles.qStatNum}>Gold</Text>
            <Text style={styles.qStatLabel}>Rank</Text>
          </View>
          <View style={styles.qStatDivider} />
          <View style={styles.qStat}>
            <Text style={styles.qStatNum}>450</Text>
            <Text style={styles.qStatLabel}>Points</Text>
          </View>
        </View>
      </View>

      {/* --- 2. STATUS & AVAILABILITY CARD --- */}
      <View style={styles.statusCard}>
        <View style={styles.statusLeft}>
          <View
            style={[
              styles.indicator,
              { backgroundColor: isOnline ? "#2ecc71" : "#bdc3c7" },
            ]}
          />
          <View>
            <Text style={styles.statusTitle}>
              {isOnline ? "Active & Visible" : "Invisible Mode"}
            </Text>
            <Text style={styles.statusDesc}>
              {isOnline
                ? "Nearby recipients can see you"
                : "Go online to receive SOS alerts"}
            </Text>
          </View>
        </View>
        <Switch
          value={isOnline}
          onValueChange={setIsOnline}
          trackColor={{ false: "#eee", true: "#c6282850" }}
          thumbColor={isOnline ? "#c62828" : "#f4f3f4"}
        />
      </View>

      {/* --- 3. PROGRESS TO NEXT DONATION --- */}
      <Text style={styles.sectionTitle}>Donation Readiness</Text>
      <View style={styles.progressCard}>
        <View style={styles.progressInfo}>
          <Text style={styles.progressPercent}>75%</Text>
          <Text style={styles.progressSub}>Recovery Period</Text>
        </View>
        <View style={styles.barContainer}>
          <View style={[styles.barFill, { width: "75%" }]} />
        </View>
        <Text style={styles.etaText}>
          You can donate again in{" "}
          <Text style={{ fontWeight: "bold", color: "#c62828" }}>18 days</Text>
        </Text>
      </View>

      {/* --- 4. QUICK ACTION GRID --- */}
      <Text style={styles.sectionTitle}>Donor Tools</Text>
      <View style={styles.grid}>
        {[
          {
            name: "Live SOS",
            icon: "broadcast-tower",
            color: "#e74c3c",
            screen: "MapScreen",
          },
          {
            name: "My History",
            icon: "history",
            color: "#3498db",
            screen: "DonationHistory",
          },
          {
            name: "Eligibility",
            icon: "check-circle",
            color: "#27ae60",
            screen: "Eligibility",
          },
          {
            name: "Certificates",
            icon: "award",
            color: "#f1c40f",
            screen: "Profile",
          },
        ].map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.gridItem}
            onPress={() => navigation.navigate(item.screen)}
          >
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: item.color + "10" },
              ]}
            >
              <FontAwesome5 name={item.icon} size={22} color={item.color} />
            </View>
            <Text style={styles.gridText}>{item.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* --- 5. RECENT HEROES (Static Data) --- */}
      <View style={styles.communityHeader}>
        <Text style={styles.sectionTitle}>Community Heroes</Text>
        <TouchableOpacity>
          <Text style={styles.viewAll}>View Leaderboard</Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.horizontalList}
      >
        {[
          { name: "Zeeshan", type: "O+", count: "12", color: "#FFEBEE" },
          { name: "Mariam", type: "B-", count: "8", color: "#E3F2FD" },
          { name: "Haris", type: "AB+", count: "15", color: "#E8F5E9" },
        ].map((hero, i) => (
          <View key={i} style={styles.heroBadge}>
            <View style={[styles.badgeCircle, { backgroundColor: hero.color }]}>
              <Text style={styles.badgeBlood}>{hero.type}</Text>
            </View>
            <Text style={styles.heroName}>{hero.name}</Text>
            <Text style={styles.heroCount}>{hero.count} Donations</Text>
          </View>
        ))}
      </ScrollView>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FB" },
  header: {
    backgroundColor: "#c62828",
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 25,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  headerHeadline: { color: "#fff", fontSize: 26, fontWeight: "bold" },
  headerSub: { color: "rgba(255,255,255,0.7)", fontSize: 14, marginTop: 2 },
  logoutBtn: {
    backgroundColor: "rgba(255,255,255,0.15)",
    padding: 12,
    borderRadius: 15,
  },

  quickStatsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.1)",
    borderRadius: 20,
    paddingVertical: 15,
  },
  qStat: { alignItems: "center" },
  qStatNum: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  qStatLabel: { color: "rgba(255,255,255,0.6)", fontSize: 11, marginTop: 2 },
  qStatDivider: {
    width: 1,
    height: 25,
    backgroundColor: "rgba(255,255,255,0.2)",
  },

  statusCard: {
    marginHorizontal: 25,
    backgroundColor: "#fff",
    borderRadius: 25,
    padding: 20,
    marginTop: -25,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
  },
  statusLeft: { flexDirection: "row", alignItems: "center" },
  indicator: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  statusTitle: { fontSize: 16, fontWeight: "bold", color: "#2c3e50" },
  statusDesc: { fontSize: 12, color: "#95a5a6", marginTop: 2 },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2c3e50",
    marginHorizontal: 25,
    marginTop: 30,
    marginBottom: 15,
  },
  progressCard: {
    marginHorizontal: 25,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 25,
    elevation: 3,
  },
  progressInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 10,
  },
  progressPercent: { fontSize: 28, fontWeight: "bold", color: "#2c3e50" },
  progressSub: { fontSize: 12, color: "#95a5a6" },
  barContainer: {
    height: 10,
    backgroundColor: "#f0f0f0",
    borderRadius: 5,
    overflow: "hidden",
  },
  barFill: { height: "100%", backgroundColor: "#c62828", borderRadius: 5 },
  etaText: {
    fontSize: 12,
    color: "#7f8c8d",
    marginTop: 12,
    textAlign: "center",
  },

  grid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 15 },
  gridItem: {
    width: (width - 60) / 2,
    backgroundColor: "#fff",
    margin: 7,
    padding: 20,
    borderRadius: 25,
    alignItems: "center",
    elevation: 2,
  },
  iconCircle: {
    width: 55,
    height: 55,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  gridText: { fontSize: 14, fontWeight: "600", color: "#34495e" },

  communityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    pr: 25,
  },
  viewAll: {
    color: "#c62828",
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 15,
    marginRight: 25,
  },
  horizontalList: { paddingLeft: 25, marginTop: 5 },
  heroBadge: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 25,
    marginRight: 15,
    alignItems: "center",
    width: 130,
    elevation: 2,
  },
  badgeCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  badgeBlood: { color: "#c62828", fontWeight: "bold", fontSize: 16 },
  heroName: { fontWeight: "bold", color: "#2c3e50" },
  heroCount: { fontSize: 11, color: "#95a5a6", marginTop: 4 },
});
