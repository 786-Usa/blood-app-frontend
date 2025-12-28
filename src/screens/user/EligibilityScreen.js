import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";

export default function EligibilityScreen({ navigation }) {
  // Dummy data (Baad mein profile se aayega)
  const lastDonationDate = "2024-11-10"; 
  const gender = "male";

  const calculateEligibility = () => {
    if (!lastDonationDate) return { eligible: true, daysLeft: 0, percentage: 100 };

    const daysRequired = gender === "female" ? 120 : 90;
    const diffInDays = Math.floor((new Date() - new Date(lastDonationDate)) / (1000 * 60 * 60 * 24));
    
    const eligible = diffInDays >= daysRequired;
    const daysLeft = eligible ? 0 : daysRequired - diffInDays;
    const progressPercentage = eligible ? 100 : (diffInDays / daysRequired) * 100;

    return { eligible, daysLeft, progressPercentage, daysRequired };
  };

  const { eligible, daysLeft, progressPercentage, daysRequired } = calculateEligibility();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Donation Eligibility</Text>

      {/* Progress Section */}
      <View style={styles.progressContainer}>
        <View style={[styles.circleBase, { borderColor: eligible ? "#2ecc71" : "#e0e0e0" }]}>
          <Text style={styles.percentageText}>{Math.floor(progressPercentage)}%</Text>
          <Text style={styles.subText}>{eligible ? "Ready" : "Waiting"}</Text>
        </View>
      </View>

      {/* Status Message */}
      <View style={[styles.statusBox, { backgroundColor: eligible ? "#e8f5e9" : "#fff3e0" }]}>
        <Text style={[styles.statusTitle, { color: eligible ? "#2e7d32" : "#e65100" }]}>
          {eligible ? "You are a Hero!" : "Wait a bit longer"}
        </Text>
        <Text style={styles.statusDescription}>
          {eligible 
            ? "It has been more than enough time since your last donation. You can save a life today." 
            : `You need to wait ${daysLeft} more days to ensure your health and blood quality.`}
        </Text>
      </View>

      {/* Details List */}
      <View style={styles.infoCard}>
        <InfoRow label="Last Donation" value={lastDonationDate || "Never"} />
        <InfoRow label="Recovery Period" value={`${daysRequired} Days (${gender})`} />
        <InfoRow label="Days Passed" value={`${daysRequired - daysLeft} Days`} />
      </View>

      {/* Action Button */}
      {eligible && (
        <TouchableOpacity 
          style={styles.actionBtn}
          onPress={() => navigation.navigate("CreateSOS")}
        >
          <Text style={styles.actionText}>DONATE NOW</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: "#f4f6f8", padding: 20, alignItems: "center" },
  title: { fontSize: 24, fontWeight: "bold", color: "#2c3e50", marginBottom: 30, alignSelf: 'flex-start' },
  progressContainer: { marginBottom: 30, alignItems: "center" },
  circleBase: { 
    width: 180, height: 180, borderRadius: 90, borderWidth: 12, 
    justifyContent: "center", alignItems: "center", backgroundColor: "#fff",
    elevation: 5
  },
  percentageText: { fontSize: 40, fontWeight: "bold", color: "#2c3e50" },
  subText: { fontSize: 16, color: "gray" },
  statusBox: { padding: 20, borderRadius: 15, width: "100%", marginBottom: 20 },
  statusTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 5 },
  statusDescription: { fontSize: 14, lineHeight: 20, color: "#555" },
  infoCard: { backgroundColor: "#fff", width: "100%", borderRadius: 15, padding: 15, elevation: 2 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#eee" },
  infoLabel: { color: "#7f8c8d" },
  infoValue: { fontWeight: "bold", color: "#2c3e50" },
  actionBtn: { backgroundColor: "#c62828", width: "100%", padding: 16, borderRadius: 12, marginTop: 25, alignItems: "center" },
  actionText: { color: "#fff", fontSize: 16, fontWeight: "bold" }
});