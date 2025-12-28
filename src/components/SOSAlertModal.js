import React, { useState, useEffect } from "react";
import { Modal, View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import socket from "../utils/socket";
import { useAuth } from "../context/AuthContext";
import { useNavigation } from "@react-navigation/native";
import { Linking } from "react-native";
import API from "../api/api";

export default function SOSAlertModal() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [visible, setVisible] = useState(false);
  const [sosData, setSosData] = useState(null);
  const [requestDetails, setRequestDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (!socket) return;

    const handleNewSOS = (data) => {
      console.log("🚨 SOS RECEIVED FROM SERVER:", data);

      setSosData(data);   // store SOS data
      setVisible(true);   // open modal

      // Try to fetch full request details to show hospital/notes/phone
      if (data?.requestId) fetchRequestDetails(data.requestId);
    };

    socket.on("new-sos", handleNewSOS);

    return () => {
      socket.off("new-sos", handleNewSOS);
    };
  }, []);

  const fetchRequestDetails = async (id) => {
    try {
      setLoadingDetails(true);
      const res = await API.get(`/request/request/${id}`);
      setRequestDetails(res.data);
    } catch (e) {
      console.warn("Failed to fetch request details", e.message || e);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleResponse = (response) => {
    if (!sosData?.requestId) return;

    console.log(`📤 Sending ${response} for request ${sosData.requestId}`);

    const payload = {
      requestId: sosData.requestId,
      response,
      donorId: user?._id,
      donorName: user?.name,
    };

    // Send with acknowledgement callback to see server response
    socket.emit("respond-sos", payload, (ack) => {
      console.log("respond-sos ack:", ack);
      // If server acknowledges success, show in-modal guidance
        if (ack && ack.ok !== false) {
        setAccepted(true);
        // If server returned updated request, merge it
        if (ack.request) setRequestDetails(ack.request);
        // Navigate to Mission screen for active guidance; pass request when available to avoid fetch 404
        try { navigation.navigate('Mission', { requestId: sosData.requestId, request: ack.request || requestDetails }); } catch (e) {}
      }
    });

    // DEV fallback: also emit a direct 'sos-update' so recipient updates immediately
    if (typeof __DEV__ !== "undefined" && __DEV__) {
      const update = { requestId: sosData.requestId, status: response === "accepted" ? "fulfilled" : "cancelled", donor: { id: user?._id, name: user?.name } };
      console.log("DEV: also emitting sos-update fallback:", update);
      socket.emit("sos-update", update);
      socket.emit("sos-accepted", update);
      // reflect acceptance locally
      setAccepted(response === "accepted");
      try { navigation.navigate('Mission', { requestId: sosData.requestId, request: requestDetails }); } catch (e) {}
    }
  };

  if (!visible || !sosData) return null;
  // ... (Aapka maujooda code upar rahega)

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 25,
    padding: 25,
    alignItems: "center",
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  alertHeader: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#c62828",
    marginBottom: 20,
  },
  bloodCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#c62828",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  bloodGroupText: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "bold",
  },
  message: {
    textAlign: "center",
    fontSize: 16,
    color: "#333",
    marginBottom: 30,
    lineHeight: 22,
  },
  btnRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  btn: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginHorizontal: 8,
  },
  rejectBtn: {
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  acceptBtn: {
    backgroundColor: "#2ecc71",
  },
  btnText: {
    fontWeight: "bold",
    color: "#fff",
    fontSize: 16,
  },
  rejectText: {
    fontWeight: "bold",
    color: "#666",
    fontSize: 16,
  },
});

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.alertHeader}>🚨 EMERGENCY SOS</Text>

          <View style={styles.bloodCircle}>
            <Text style={styles.bloodGroupText}>
              {sosData.bloodGroup}
            </Text>
          </View>

          <Text style={styles.message}>
            A patient urgently needs{" "}
            <Text style={{ fontWeight: "bold" }}>
              {sosData.bloodGroup}
            </Text>{" "}
            blood.
          </Text>

          {/* If donor accepted, show guidance view */}
          {!accepted ? (
            <View style={styles.btnRow}>
              <TouchableOpacity
                style={[styles.btn, styles.rejectBtn]}
                onPress={() => handleResponse("rejected")}
              >
                <Text style={styles.rejectText}>REJECT</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.btn, styles.acceptBtn]}
                onPress={() => handleResponse("accepted")}
              >
                <Text style={styles.btnText}>ACCEPT</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ width: '100%' }}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: '#2c3e50', marginBottom: 8, textAlign: 'center' }}>You're on the way!</Text>

              {loadingDetails ? (
                <ActivityIndicator size="small" color="#c62828" />
              ) : (
                <View style={styles.instructionCard}>
                  <Text style={{ fontWeight: '700', marginBottom: 6 }}>{requestDetails?.hospital || sosData?.hospital}</Text>
                  <Text style={styles.instructionText}>Urgency: { (requestDetails?.urgencyLevel || sosData?.urgencyLevel || 'normal').toUpperCase() }</Text>
                  { (requestDetails?.notes || sosData?.notes) ? (
                    <Text style={styles.instructionText}>Notes: {requestDetails?.notes || sosData?.notes}</Text>
                  ) : null }
                </View>
              )}

              <View style={{flexDirection:'row', marginTop:12}}>
                <TouchableOpacity style={styles.actionBtn} onPress={() => {
                  const coords = requestDetails?.location?.coordinates || sosData?.location?.coordinates;
                  if (coords && coords.length === 2) {
                    const lat = coords[1];
                    const lng = coords[0];
                    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
                    Linking.openURL(url).catch((e) => console.warn('Could not open maps', e));
                  } else if (requestDetails?.hospital || sosData?.hospital) {
                    // fallback: open Google Maps search by hospital name
                    const q = encodeURIComponent(requestDetails?.hospital || sosData?.hospital);
                    const url = `https://www.google.com/maps/search/?api=1&query=${q}`;
                    Linking.openURL(url).catch((e) => console.warn('Could not open maps', e));
                  }
                }}>
                  <Text style={styles.actionText}>Get Directions</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionBtn} onPress={() => {
                  const phone = requestDetails?.recipient?.phone || requestDetails?.recipientPhone || sosData?.recipientPhone || requestDetails?.phone;
                  if (phone) Linking.openURL(`tel:${phone}`).catch((e) => console.warn('Could not open dialer', e));
                }}>
                  <Text style={styles.actionText}>Call Recipient</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={{ marginTop: 12, alignItems: 'center' }} onPress={() => { setVisible(false); setSosData(null); setAccepted(false); setRequestDetails(null); }}>
                <Text style={{ color: '#666' }}>Done</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}
