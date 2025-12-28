import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import API from "../../api/api";

export default function MyRequestsScreen({ navigation }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/request/my-requests")
      .then(res => setRequests(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;
  }

  if (requests.length === 0) {
    return <Text style={styles.empty}>No SOS requests yet</Text>;
  }

  return (
    <FlatList
      data={requests}
      keyExtractor={item => item._id}
      contentContainerStyle={{ padding: 20 }}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.card}
          onPress={() =>
            navigation.navigate("SOSStatus", { requestId: item._id })   
          }
        >
          <Text style={styles.title}>{item.bloodGroup}</Text>
          <Text>Status: {item.status}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3,
  },
  title: {
    fontWeight: "bold",
    fontSize: 16,
  },
  empty: {
    textAlign: "center",
    marginTop: 50,
    color: "#777",
  },
});
