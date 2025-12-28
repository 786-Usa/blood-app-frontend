import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { DrawerContentScrollView, DrawerItemList } from "@react-navigation/drawer";
import { useAuth } from "../context/AuthContext";

export default function Sidebar(props) {
  const { user, logout } = useAuth();

  
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", onPress: () => logout(), style: "destructive" },
    ]);
  };

  return (
    <View style={{ flex: 1 }}>
      <DrawerContentScrollView {...props}>
        {/* Sidebar Header with User Profile */}
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0) || "U"}</Text>
          </View>
          <Text style={styles.userName}>{user?.name}</Text>
          <Text style={styles.userPhone}>{user?.phone}</Text>
          <View style={styles.bloodBadge}>
            <Text style={styles.bloodText}>{user?.bloodGroup}</Text>
          </View>
        </View>

        {/* Default Navigation Items (Home, History, etc.) */}
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      {/* Custom Logout Button at Bottom */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>🚪 Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  profileSection: {
    padding: 20,
    backgroundColor: "#c62828",
    alignItems: "center",
    marginBottom: 10,
    marginTop: -5,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  avatarText: { fontSize: 30, fontWeight: "bold", color: "#c62828" },
  userName: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  userPhone: { color: "#ffcdd2", fontSize: 14 },
  bloodBadge: {
    marginTop: 10,
    backgroundColor: "#fff",
    paddingHorizontal: 15,
    paddingVertical: 3,
    borderRadius: 20,
  },
  bloodText: { color: "#c62828", fontWeight: "bold" },
  logoutButton: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    marginBottom: 20,
  },
  logoutText: { color: "#c62828", fontWeight: "bold", fontSize: 16 },
});