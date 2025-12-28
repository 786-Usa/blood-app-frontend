import React, { useState, useEffect, useCallback } from "react";
import { 
  View, Text, StyleSheet, TouchableOpacity, Switch, TextInput,
  ScrollView, Alert, ActivityIndicator, RefreshControl 
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import API from "../../api/api";

export default function ProfileScreen() {
  const { user, setUser, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // BUG FIX 1: Local state ko user context ke saath hamesha sync mein rakhna
  const [editData, setEditData] = useState({
    name: "",
    phone: "",
    bloodGroup: "",
    email: ""
  });

  // Jab bhi user context update ho (back aane par ya save karne par), state sync karein
  useEffect(() => {
    if (user) {
      setEditData({
        name: user.name || "",
        phone: user.phone || "",
        bloodGroup: user.bloodGroup || "",
        email: user.email || ""
      });
      setIsEnabled(user.availabilityStatus === "available");
    }
  }, [user]);

  const [isEnabled, setIsEnabled] = useState(user?.availabilityStatus === "available");

  // --- 1. Save Profile Changes ---
  const handleSaveProfile = async () => {
    // Validation check
    if (!editData.name || !editData.phone) {
      Alert.alert("Error", "Name and Phone are required");
      return;
    }

    setLoading(true);
    try {
      // Backend API Hit
      const res = await API.put("/user/update-profile", editData);
      
      // BUG FIX 2: Success response check aur context update
      if (res.data && res.data.user) {
        setUser(res.data.user); // Global Context update (Sidebar/Home update ho jayenge)
        setIsEditing(false);
        Alert.alert("Success", "Profile updated successfully!");
      }
    } catch (err) {
      console.error("Update Error:", err.response?.data || err.message);
      Alert.alert("Error", err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  // --- 2. Toggle Availability ---
  const toggleSwitch = async () => {
    const oldStatus = isEnabled;
    const newStatus = !isEnabled ? "available" : "busy";
    setIsEnabled(!isEnabled);
    try {
      const res = await API.put("/user/availability", { availabilityStatus: newStatus });
      setUser(res.data.user); // Context sync
    } catch (err) {
      setIsEnabled(oldStatus);
      Alert.alert("Error", "Server connection failed");
    }
  };

  // --- 3. Refresh Logic ---
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await API.get("/user/profile");
      setUser(res.data);
    } catch (err) {
      console.log("Refresh failed");
    } finally {
      setRefreshing(false);
    }
  }, []);

  if (!user) return <ActivityIndicator size="large" color="#c62828" style={{marginTop: 50}} />;

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>{user.name?.charAt(0).toUpperCase()}</Text>
        </View>
        
        {isEditing ? (
          <TextInput 
            style={styles.nameInput}
            value={editData.name}
            onChangeText={(txt) => setEditData({...editData, name: txt})}
            placeholder="Enter Name"
          />
        ) : (
          <Text style={styles.userName}>{user.name}</Text>
        )}

        <View style={styles.bloodBadge}>
          <Text style={styles.bloodText}>{user.bloodGroup || "N/A"}</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionRow}>
        {!isEditing ? (
          <TouchableOpacity style={styles.editBtn} onPress={() => setIsEditing(true)}>
            <Text style={styles.editBtnText}>✏️ Edit Profile</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.editActions}>
            <TouchableOpacity 
              style={[styles.saveBtn, loading && { opacity: 0.7 }]} 
              onPress={handleSaveProfile} 
              disabled={loading}
            >
              {loading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
            </TouchableOpacity>
            <TouchableOpacity 
               style={styles.cancelBtn} 
               onPress={() => {
                 setIsEditing(false);
                 // Resetting local state to original user data
                 setEditData({
                    name: user.name,
                    phone: user.phone,
                    bloodGroup: user.bloodGroup,
                    email: user.email
                 });
               }}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Settings Section */}
      {!isEditing && (
        <View style={styles.settingsCard}>
          <View style={styles.row}>
            <View>
              <Text style={styles.rowTitle}>Online Status</Text>
              <Text style={styles.rowSub}>Available for donations</Text>
            </View>
            <Switch
              trackColor={{ false: "#767577", true: "#ffcdd2" }}
              thumbColor={isEnabled ? "#c62828" : "#f4f3f4"}
              onValueChange={toggleSwitch}
              value={isEnabled}
            />
          </View>
        </View>
      )}

      {/* Details Section */}
      <View style={styles.detailsSection}>
        <Text style={styles.sectionTitle}>Account Details</Text>
        
        <EditableInfoRow 
          label="Phone" 
          value={isEditing ? editData.phone : user.phone} 
          isEditing={isEditing}
          onChange={(txt) => setEditData({...editData, phone: txt})}
          keyboardType="phone-pad"
        />
        
        <EditableInfoRow 
          label="Email" 
          value={isEditing ? editData.email : user.email} 
          isEditing={isEditing}
          onChange={(txt) => setEditData({...editData, email: txt})}
          keyboardType="email-address"
        />

        <EditableInfoRow 
          label="Blood Group" 
          value={isEditing ? editData.bloodGroup : user.bloodGroup} 
          isEditing={isEditing}
          onChange={(txt) => setEditData({...editData, bloodGroup: txt})}
          autoCapitalize="characters"
        />
      </View>

      {!isEditing && (
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Logout Account</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

// EditableInfoRow remains the same...
function EditableInfoRow({ label, value, isEditing, onChange, ...props }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      {isEditing ? (
        <TextInput 
          style={styles.rowInput}
          value={value}
          onChangeText={onChange}
          {...props}
        />
      ) : (
        <Text style={styles.infoValue}>{value || "N/A"}</Text>
      )}
    </View>
  );
}

// Styles remains the same...

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  header: { backgroundColor: "#fff", alignItems: "center", paddingVertical: 30, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, elevation: 3 },
  avatarPlaceholder: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#c62828", justifyContent: "center", alignItems: "center" },
  avatarText: { color: "#fff", fontSize: 32, fontWeight: "bold" },
  userName: { fontSize: 22, fontWeight: "bold", marginTop: 10, color: "#2c3e50" },
  nameInput: { fontSize: 20, fontWeight: "bold", marginTop: 10, color: "#c62828", borderBottomWidth: 1, borderBottomColor: '#ccc', width: '60%', textAlign: 'center' },
  bloodBadge: { backgroundColor: "#ffebee", paddingHorizontal: 15, paddingVertical: 5, borderRadius: 15, marginTop: 5 },
  bloodText: { color: "#c62828", fontWeight: "bold" },
  
  actionRow: { paddingHorizontal: 20, marginTop: -20, alignItems: 'center' },
  editBtn: { backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, elevation: 5, shadowOpacity: 0.1 },
  editBtnText: { fontWeight: 'bold', color: '#c62828' },
  
  editActions: { flexDirection: 'row', gap: 10 },
  saveBtn: { backgroundColor: '#27ae60', paddingHorizontal: 25, paddingVertical: 10, borderRadius: 20 },
  saveBtnText: { color: '#fff', fontWeight: 'bold' },
  cancelBtn: { backgroundColor: '#7f8c8d', paddingHorizontal: 25, paddingVertical: 10, borderRadius: 20 },
  cancelBtnText: { color: '#fff', fontWeight: 'bold' },

  settingsCard: { margin: 20, marginTop: 40, backgroundColor: "#fff", borderRadius: 15, padding: 20, elevation: 2 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rowTitle: { fontSize: 16, fontWeight: "bold" },
  rowSub: { fontSize: 12, color: "gray" },

  detailsSection: { margin: 20, backgroundColor: '#fff', borderRadius: 15, padding: 15, elevation: 2 },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#95a5a6', marginBottom: 10 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: "#f1f1f1" },
  infoLabel: { color: "#7f8c8d" },
  infoValue: { fontWeight: "bold", color: "#2c3e50" },
  rowInput: { fontWeight: 'bold', color: '#c62828', borderBottomWidth: 1, borderBottomColor: '#e74c3c', padding: 2, minWidth: 100, textAlign: 'right' },

  logoutBtn: { margin: 20, padding: 18, alignItems: "center", borderRadius: 15, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ffcdd2' },
  logoutText: { color: "#c62828", fontWeight: "bold" }
});