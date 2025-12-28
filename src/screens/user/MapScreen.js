import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Text,
  ActivityIndicator,
  Dimensions,
  Alert,
} from "react-native";
import MapView, { Marker, Circle } from "react-native-maps";
import * as Location from "expo-location";
import API from "../../api/api";

const { width, height } = Dimensions.get("window");

export default function MapScreen({ route }) {
  const [location, setLocation] = useState(null);
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [radius, setRadius] = useState(5000); // 5km initial radius

  useEffect(() => {
    (async () => {
      // 1. Get User Permissions & Location
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        alert("Permission to access location was denied");
        return;
      }

      let userLocation = await Location.getCurrentPositionAsync({});
      const coords = {
        latitude: userLocation.coords.latitude,
        longitude: userLocation.coords.longitude,
      };
      setLocation(coords);

      // 2. Fetch Nearby Donors from Backend
      fetchNearbyDonors(coords);
    })();
  }, []);

  const fetchNearbyDonors = async (coords) => {
    try {
      const res = await API.post("/user/nearby-donors", {
        latitude: coords.latitude,
        longitude: coords.longitude,
        bloodGroup: route.params?.bloodGroup || "O+",
      });

      // Normalize response to an array of donors
      let donorsData = [];
      if (res && res.data) {
        if (Array.isArray(res.data)) donorsData = res.data;
        else if (Array.isArray(res.data.donors)) donorsData = res.data.donors;
        else if (Array.isArray(res.data.data)) donorsData = res.data.data;
      }

      setDonors(donorsData);
    } catch (err) {
      console.error("Map Fetch Error:", err);
      if (err.response?.status === 404) {
        Alert.alert("No donors", "No nearby donors found for your request.");
      } else {
        Alert.alert("Error", "Failed to fetch nearby donors");
      }
    } finally {
      setLoading(false);
    }
  };

  // Ensure we have a location before rendering MapView (avoid spreading undefined)
  if (
    loading ||
    !location ||
    typeof location.latitude !== "number" ||
    typeof location.longitude !== "number"
  ) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#c62828" />
        <Text>Loading map...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
       // provider={null} // PROVIDER_GOOGLE agar aap Google Maps use karna chahte hain
        style={styles.map}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
      >
        {/* 1. Recipient/Current User Marker */}
        {location && (
          <>
            <Marker
              coordinate={location}
              title="Your Location"
              pinColor="blue"
            />
            <Circle
              center={location}
              radius={radius}
              fillColor="rgba(231, 76, 60, 0.2)"
              strokeColor="#e74c3c"
            />
          </>
        )}

        {/* 2. Dynamic Donor Markers from Backend */}
        {donors
          .filter(
            (donor) =>
              donor &&
              donor.location &&
              Array.isArray(donor.location.coordinates) &&
              donor.location.coordinates.length === 2 &&
              typeof donor.location.coordinates[0] === "number" &&
              typeof donor.location.coordinates[1] === "number"
          )
          .map((donor) => (
            <Marker
              key={donor._id}
              coordinate={{
                latitude: donor.location.coordinates[1],
                longitude: donor.location.coordinates[0],
              }}
              title={donor.name || "Donor"}
              description={`Blood Group: ${donor.bloodGroup}`}
              pinColor="red"
            />
          ))}
      </MapView>

      {/* 3. Floating Stats Overlay */}
      <View style={styles.overlay}>
        <Text style={styles.statsText}>
          {donors.length} Potential Donors Found
        </Text>
        <Text style={styles.subText}>Within {radius / 1000}km Radius</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  map: { ...StyleSheet.absoluteFillObject },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  overlay: {
    position: "absolute",
    top: 50,
    backgroundColor: "rgba(255,255,255,0.9)",
    padding: 15,
    borderRadius: 15,
    width: "90%",
    elevation: 5,
    alignItems: "center",
  },
  statsText: { fontSize: 18, fontWeight: "bold", color: "#2c3e50" },
  subText: { fontSize: 12, color: "#7f8c8d" },
  bloodMarker: {
    backgroundColor: "#c62828",
    padding: 5,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#fff",
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  bloodText: { color: "#fff", fontWeight: "bold", fontSize: 10 },
});
