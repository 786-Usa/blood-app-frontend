import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from "react-native";

export default function DonationHistoryScreen() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Placeholder for API call (getDonationHistory)
  useEffect(() => {
    // Dummy Data based on your model/controller
    const dummyData = [
      {
        _id: "1",
        donationDate: "2023-10-15T10:00:00Z",
        location: "City Blood Bank",
        donorId: { name: "Ali Ahmed", bloodGroup: "O+" },
        recipientId: { name: "Zohaib", bloodGroup: "O+" }
      },
      {
        _id: "2",
        donationDate: "2023-06-10T14:30:00Z",
        location: "Red Crescent Hospital",
        donorId: { name: "Ali Ahmed", bloodGroup: "O+" },
        recipientId: { name: "Sara Khan", bloodGroup: "O+" }
      }
    ];

    setTimeout(() => {
      setHistory(dummyData);
      setLoading(false);
    }, 1000);
  }, []);

  const renderItem = ({ item }) => {
    const formattedDate = new Date(item.donationDate).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    return (
      <View style={styles.historyCard}>
        <View style={styles.dateBox}>
          <Text style={styles.dateText}>{formattedDate.split(' ')[0]}</Text>
          <Text style={styles.monthText}>{formattedDate.split(' ')[1]}</Text>
        </View>

        <View style={styles.detailsBox}>
          <Text style={styles.recipientName}>
            {/* Logic based on your controller's populate */}
            Recipient: {item.recipientId?.name || "N/A"}
          </Text>
          <Text style={styles.locationText}>📍 {item.location}</Text>
          <View style={styles.bloodBadge}>
            <Text style={styles.bloodText}>{item.recipientId?.bloodGroup}</Text>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#c62828" />
        <Text>Fetching History...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Donation History</Text>
      
      {history.length > 0 ? (
        <FlatList
          data={history}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No donations recorded yet.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f6f8", padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, color: "#2c3e50" },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  historyCard: {
    backgroundColor: "#fff",
    borderRadius: 15,
    flexDirection: "row",
    padding: 15,
    marginBottom: 15,
    elevation: 3,
    alignItems: "center"
  },
  dateBox: {
    backgroundColor: "#ffebee",
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
    width: 60
  },
  dateText: { fontSize: 18, fontWeight: "bold", color: "#c62828" },
  monthText: { fontSize: 12, color: "#c62828", textTransform: "uppercase" },
  detailsBox: { flex: 1, marginLeft: 15 },
  recipientName: { fontSize: 16, fontWeight: "bold", color: "#2c3e50" },
  locationText: { color: "#7f8c8d", fontSize: 13, marginTop: 4 },
  bloodBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 5,
    marginTop: 8
  },
  bloodText: { fontSize: 12, fontWeight: "bold", color: "#c62828" },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { color: "gray", fontSize: 16 }
});