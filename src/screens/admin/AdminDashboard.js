import React, { useEffect, useState, useCallback } from "react";
import { 
  View, Text, ScrollView, TouchableOpacity, StyleSheet, 
  ActivityIndicator, Alert, RefreshControl, TextInput 
} from "react-native";
import { useAuth } from "../../context/AuthContext"; // Auth context import kiya
import API from "../../api/api"; 

export default function AdminDashboard() {
  const { logout } = useAuth(); // Logout function access kiya
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDonors: 0,
    totalRequests: 0,
    fulfilledRequests: 0,
    successRate: 0
  });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // --- 1. Fetch Data ---
  const fetchAdminData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        API.get("/admin/stats"), 
        API.get("/admin/users")  
      ]);

      if (statsRes.data.stats) setStats(statsRes.data.stats);
      if (usersRes.data.users) setUsers(usersRes.data.users);
    } catch (err) {
      console.error("Dashboard Fetch Error:", err.response?.data || err.message);
      Alert.alert("Error", "Failed to fetch updated data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAdminData();
  }, []);

  // --- 2. Action: Toggle Block ---
  const handleToggleBlock = (userId, currentStatus, userName) => {
    Alert.alert(
      currentStatus ? "Unblock User" : "Block User",
      `Are you sure you want to ${currentStatus ? 'unblock' : 'block'} ${userName}?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Yes, Proceed", 
          onPress: async () => {
            try {
              const res = await API.put("/admin/toggle-block", { userId });
              if (res.data.success) {
                setUsers(prev => prev.map(u => 
                  u._id === userId ? { ...u, isBlocked: res.data.isBlocked } : u
                ));
              }
            } catch (err) {
              Alert.alert("Error", "Action failed");
            }
          }
        }
      ]
    );
  };

  // --- 3. Action: Logout ---
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout from Admin Panel?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", onPress: logout, style: "destructive" }
    ]);
  };

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#c62828" />
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      {/* Header with Logout Button */}
      <View style={styles.headerRow}>
        <Text style={styles.header}>Admin Panel</Text>
        <TouchableOpacity style={styles.logoutBtnTop} onPress={handleLogout}>
          <Text style={styles.logoutBtnText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Statistics Section */}
        <View style={styles.statsRow}>
          <StatCard label="Total Users" value={stats.totalUsers} color="#3498db" />
          <StatCard label="Donors" value={stats.totalDonors} color="#2ecc71" />
          <StatCard label="SOS" value={stats.totalRequests} color="#e74c3c" />
        </View>

        <View style={styles.successBar}>
          <Text style={styles.successText}>Request Success Rate: {stats.successRate}%</Text>
        </View>

        {/* User Management Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>User Management</Text>
          <TextInput
            style={styles.searchBox}
            placeholder="Search name or phone..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />

          {users
            .filter(u => {
              const name = (u.name || "").toString();
              const phone = (u.phone || "").toString();
              const q = (searchQuery || "").toString().toLowerCase();
              return name.toLowerCase().includes(q) || phone.includes(q);
            })
            .map((item) => (
              <View key={item._id} style={styles.userCard}>
                <View style={styles.userInfo}>
                   <View style={[styles.bloodBadge, {backgroundColor: item.isBlocked ? '#bdc3c7' : '#c62828'}]}>
                      <Text style={styles.bloodText}>{item.bloodGroup}</Text>
                   </View>
                   <View style={{marginLeft: 10}}>
                      <Text style={styles.userName}>{item.name}</Text>
                      <Text style={styles.userPhone}>{item.phone}</Text>
                   </View>
                </View>
                
                {item.role !== 'admin' && (
                  <TouchableOpacity 
                    style={[styles.actionBtn, item.isBlocked ? styles.unblockBtn : styles.blockBtn]}
                    onPress={() => handleToggleBlock(item._id, item.isBlocked, item.name)}
                  >
                    <Text style={styles.btnText}>{item.isBlocked ? "Unblock" : "Block"}</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const StatCard = ({ label, value, color }) => (
  <View style={[styles.card, { borderTopColor: color, borderTopWidth: 4 }]}>
    <Text style={[styles.statValue, {color}]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f7f6", paddingHorizontal: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerRow: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', 
    paddingHorizontal: 15, paddingTop: 50, paddingBottom: 15, backgroundColor: '#fff', elevation: 2 
  },
  header: { fontSize: 24, fontWeight: "bold", color: "#2c3e50" },
  logoutBtnTop: { backgroundColor: '#ffebee', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 },
  logoutBtnText: { color: '#c62828', fontWeight: 'bold', fontSize: 13 },
  
  statsRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 20, marginBottom: 15 },
  card: { backgroundColor: "#FFF", padding: 15, borderRadius: 12, width: "31%", elevation: 3, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: "bold" },
  statLabel: { fontSize: 10, color: "gray", marginTop: 4, fontWeight: 'bold' },
  
  successBar: { backgroundColor: '#e8f4fd', padding: 10, borderRadius: 10, marginBottom: 20, alignItems: 'center' },
  successText: { color: '#2980b9', fontWeight: 'bold', fontSize: 13 },

  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 12, color: '#34495e' },
  searchBox: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 15, elevation: 1, borderWidth: 1, borderColor: '#eee' },

  userCard: { 
    backgroundColor: "#FFF", padding: 12, borderRadius: 12, 
    flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10, elevation: 2 
  },
  userInfo: { flexDirection: 'row', alignItems: 'center' },
  bloodBadge: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  bloodText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  userName: { fontSize: 15, fontWeight: "bold", color: '#2c3e50' },
  userPhone: { fontSize: 12, color: 'gray' },

  actionBtn: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 6 },
  blockBtn: { backgroundColor: "#ffcdd2" },
  unblockBtn: { backgroundColor: "#c8e6c9" },
  btnText: { fontWeight: "bold", fontSize: 12, color: '#444' }
});