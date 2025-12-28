import React, { useState } from "react";
import { 
  View, Text, StyleSheet, FlatList, TouchableOpacity, 
  TextInput, Linking, Platform 
} from "react-native";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";

// Mock Data: Actual app mein aap API ya Google Places se fetch karenge
const HOSPITALS_DATA = [
  {
    id: "1",
    name: "Mayo Hospital",
    address: "Hospital Road, Lahore",
    phone: "+924299211102",
    distance: "1.2 km",
    type: "Public",
    coordinates: { lat: 31.5761, lng: 74.3129 }
  },
  {
    id: "2",
    name: "Doctor's Hospital",
    address: "Johar Town, Lahore",
    phone: "+924211122344",
    distance: "4.5 km",
    type: "Private",
    coordinates: { lat: 31.4805, lng: 74.2811 }
  },
  {
    id: "3",
    name: "Jinnah Hospital",
    address: "Usman Rd, Quaid-i-Azam Campus",
    phone: "+924299231400",
    distance: "3.8 km",
    type: "Public",
    coordinates: { lat: 31.4851, lng: 74.3005 }
  }
];

export default function HospitalsScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState("");

  const openMaps = (lat, lng, label) => {
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${lat},${lng}`;
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`
    });
    Linking.openURL(url);
  };

  const makeCall = (phone) => {
    Linking.openURL(`tel:${phone}`);
  };

  const renderHospitalCard = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name="hospital-marker" size={30} color="#c62828" />
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.hospitalName}>{item.name}</Text>
          <Text style={styles.hospitalType}>{item.type} Hospital</Text>
        </View>
        <Text style={styles.distanceText}>{item.distance}</Text>
      </View>

      <View style={styles.addressRow}>
        <Ionicons name="location-outline" size={16} color="#7f8c8d" />
        <Text style={styles.addressText}>{item.address}</Text>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity 
          style={[styles.actionBtn, styles.callBtn]} 
          onPress={() => makeCall(item.phone)}
        >
          <Ionicons name="call" size={18} color="#fff" />
          <Text style={styles.actionBtnText}>Call</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionBtn, styles.mapBtn]} 
          onPress={() => openMaps(item.coordinates.lat, item.coordinates.lng, item.name)}
        >
          <MaterialCommunityIcons name="directions" size={18} color="#c62828" />
          <Text style={[styles.actionBtnText, {color: '#c62828'}]}>Directions</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Search Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nearby Hospitals</Text>
      </View>

      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#95a5a6" />
          <TextInput 
            placeholder="Search hospital name..."
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <FlatList 
        data={HOSPITALS_DATA}
        keyExtractor={(item) => item.id}
        renderItem={renderHospitalCard}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingTop: 50, 
    paddingHorizontal: 20, 
    paddingBottom: 20,
    backgroundColor: '#fff'
  },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', marginLeft: 15, color: '#2c3e50' },
  
  searchSection: { padding: 20, backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, elevation: 2 },
  searchBar: { 
    flexDirection: 'row', 
    backgroundColor: '#f1f2f6', 
    padding: 12, 
    borderRadius: 15, 
    alignItems: 'center' 
  },
  searchInput: { marginLeft: 10, fontSize: 16, flex: 1 },

  listContainer: { padding: 20 },
  card: { 
    backgroundColor: '#fff', 
    borderRadius: 20, 
    padding: 20, 
    marginBottom: 20, 
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { 
    backgroundColor: '#fdedec', 
    padding: 10, 
    borderRadius: 12 
  },
  infoContainer: { flex: 1, marginLeft: 15 },
  hospitalName: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
  hospitalType: { fontSize: 13, color: '#95a5a6', marginTop: 2 },
  distanceText: { fontSize: 14, fontWeight: '600', color: '#c62828' },
  
  addressRow: { flexDirection: 'row', alignItems: 'center', marginTop: 15 },
  addressText: { marginLeft: 8, fontSize: 14, color: '#7f8c8d', flex: 1 },

  actionRow: { flexDirection: 'row', marginTop: 20, gap: 10 },
  actionBtn: { 
    flex: 1, 
    flexDirection: 'row', 
    padding: 12, 
    borderRadius: 12, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  callBtn: { backgroundColor: '#c62828' },
  mapBtn: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#c62828' },
  actionBtnText: { marginLeft: 8, fontWeight: 'bold', fontSize: 14, color: '#fff' }
});