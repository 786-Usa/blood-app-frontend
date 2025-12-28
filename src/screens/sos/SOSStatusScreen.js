import React, { useEffect, useState , useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import API from "../../api/api";
import socket from "../../utils/socket";
import { Linking } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";

export default function SOSStatusScreen({ navigation, route }) {
const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const fetchedDonors = useRef(new Set());
  
  // 1. ID ko Ref mein save karein taake refresh par lost na ho
  const savedId = useRef(route.params?.requestId);

  // Agar route.params mein ID hai aur ref abhi khali hai, toh ref update karein
  if (route.params?.requestId && !savedId.current) {
    savedId.current = route.params.requestId;
  }

  const requestId = savedId.current;

  const statusColor = {
    pending: "#f39c12",
    fulfilled: "#2ecc71",
    cancelled: "#e74c3c",
  };

  // const fetchStatus = async (id) => {
  //   try {
  //     console.log("📡 Fetching details for locked ID:", id);
  //     const res = await API.get(`/request/request/${id}`);
  //     setRequest(res.data);
  //   } catch (err) {
  //     console.error("❌ Fetch Error:", err.response?.data || err.message);
  //     // Sirf server error par redirect karein
  //     if (err.response?.status === 404) {
  //       Alert.alert("Error", "Request not found");
  //       navigation.replace("RecipientHome");
  //     }
  //   } finally {
  //     setLoading(false);
  //   }
  // };


//  useEffect(() => {
//     // 2. Sirf tabhi kaam karein agar requestId (ref se) mojood ho
//     if (requestId) {
//       fetchStatus(requestId);

//       socket.emit("join-request", requestId);
//       socket.on("sos-update", (payload) => {
//         if (payload.requestId === requestId) {
//           setRequest((prev) => (prev ? { ...prev, status: payload.status } : null));
//         }
//       });
//     } else {
//       // Agar waqai kabhi ID mili hi nahi (pehli baar bhi nahi)
//       const timer = setTimeout(() => {
//         if (!requestId) {
//           console.log("🚫 Final Check: No ID ever received. Redirecting...");
//           navigation.replace("RecipientHome");
//         }
//       }, 2000);
//       return () => clearTimeout(timer);
//     }

//     return () => {
//       socket.off("sos-update");
//       if (requestId) socket.emit("leave-request", requestId);
//     };
//   }, [requestId]); // Depend on locked ID

const fetchStatus = async (id) => {
  try {
    console.log("📡 Fetching details for locked ID:", id);
    const res = await API.get(`/request/request/${id}`);
    setRequest(res.data);
    
    // ✅ YAHAN JOIN KAREIN: Jaise hi data aaye, recipient room join kar lein
    if (res.data.recipientId) {
       console.log("🔑 Joining user room:", res.data.recipientId);
       socket.emit("join-user", res.data.recipientId);
    }
  } catch (err) {
    console.error("❌ Fetch Error:", err.message);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  // Declare handlers and vars in outer scope so cleanup can always access them
  let pollId = null;

  const handleUpdate = (payload) => {
    console.log("🔔 sos-update received on SOSStatusScreen:", payload);
    if (payload?.requestId === requestId) {
      setRequest((prev) => {
        const base = prev ? { ...prev } : {};
        const newStatus = payload.status || base.status;

        // Merge donor information if present in the payload
        let donor = base.donor || null;
        if (payload.donor && typeof payload.donor === "object") {
          donor = { ...(base.donor || {}), ...payload.donor };
        } else if (payload.fulfilledBy && typeof payload.fulfilledBy === "object") {
          donor = { ...(base.donor || {}), ...payload.fulfilledBy };
        } else if (payload.fulfilledByName || payload.fulfilledByPhone) {
          donor = { ...(base.donor || {}), name: payload.fulfilledByName, phone: payload.fulfilledByPhone };
        }

        const updated = { ...base, status: newStatus, donor };
        console.log("🔄 Local State Updated to:", updated?.status, "donor:", updated?.donor);

        // If we only have donor id, attempt to fetch donor profile from API
        const donorId = updated?.donor?.id || updated?.fulfilledBy;
        if (donorId && (!updated.donor?.name || !updated.donor?.phone) && !fetchedDonors.current.has(donorId)) {
          fetchedDonors.current.add(donorId);
          (async () => {
            try {
              const donorInfo = await fetchDonorProfile(donorId);
              if (donorInfo) {
                setRequest((p) => ({ ...(p || {}), donor: { ...(p?.donor || {}), ...donorInfo } }));
              }
            } catch (e) {
              console.warn('Donor fetch failed', e.message || e);
            }
          })();
        }

        return updated;
      });
    }
  };

  const altEvents = [
    "sos-update",
    "sos-accepted",
    "sos-response",
    "request-accepted",
    "request-update",
    "request-status",
    "sos-fulfill",
  ];

  // Try several likely user endpoints to resolve a donor id to profile
  const fetchDonorProfile = async (donorId) => {
    if (!donorId) return null;
    const candidates = [
      `/user/${donorId}`,
      `/users/${donorId}`,
      `/user/profile/${donorId}`,
      `/user/get/${donorId}`,
    ];
    for (const ep of candidates) {
      try {
        const res = await API.get(ep);
        if (res?.data) {
          // Normalize common fields
          const d = res.data;
          return { name: d.name || d.fullName || d.username, phone: d.phone || d.mobile || d.contact };
        }
      } catch (e) {
        // try next
      }
    }
    return null;
  };

  const onAny = (event, ...args) => console.log("🛰️ SOSStatus any-event:", event, args);

  if (requestId) {
    fetchStatus(requestId);

    // register listeners
    altEvents.forEach((ev) => socket.on(ev, handleUpdate));
    socket.onAny(onAny);

    // DEV fallback polling: check server every 4s until status changes from pending
    if (typeof __DEV__ !== "undefined" && __DEV__) {
      pollId = setInterval(async () => {
        try {
          const res = await API.get(`/request/request/${requestId}`);
          if (res?.data?.status && res.data.status !== request?.status) {
            console.log("DEV poll: status changed to", res.data.status);
            setRequest(res.data);
            if (res.data.status !== "pending") {
              clearInterval(pollId);
              pollId = null;
            }
          }
        } catch (e) {
          console.warn("DEV poll error", e.message || e);
        }
      }, 4000);
    }
  }

  return () => {
    try {
      altEvents.forEach((ev) => socket.off(ev, handleUpdate));
      socket.offAny(onAny);
    } catch (e) {
      // ignore if handlers weren't attached
    }
    if (pollId) clearInterval(pollId);
  };
}, [requestId]);



  const cancelSOS = async () => {
    Alert.alert("Cancel SOS?", "This will stop searching for donors.", [
      { text: "No" },
      {
        text: "Yes, Cancel",
        style: "destructive",
        onPress: async () => {
          try {
            await API.post("/request/cancel", { requestId });
            navigation.replace("RecipientHome");
          } catch {
            Alert.alert("Error", "Unable to cancel request");
          }
        },
      },
    ]);
  };

  // Loading State
  if (loading && !request) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#c62828" />
        <Text style={styles.loadingText}>Loading Status...</Text>
        <Text style={{fontSize: 10, color: '#ccc'}}>ID: {requestId || "Initializing..."}</Text>
      </View>
    );
  }

  // Request Not Found State
  if (!request) {
    return (
      <View style={styles.loader}>
        <Text>No active request data found.</Text>
        <TouchableOpacity onPress={() => navigation.replace("RecipientHome")}>
          <Text style={{ color: 'blue', marginTop: 10 }}>Go Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Donor Found Card */}
      {request.status === "fulfilled" && (request.donor || request.fulfilledBy) && (
        <View style={styles.foundCard}>
          <Text style={styles.foundTitle}>Donor Found</Text>
          <Text style={styles.foundLabel}>Name: <Text style={styles.foundValue}>{request.donor?.name || request.fulfilledBy?.name || request.fulfilledByName || "Unknown"}</Text></Text>
          <Text style={styles.foundLabel}>Blood Group: <Text style={styles.foundValue}>{request.donor?.bloodGroup || request.bloodGroup}</Text></Text>
          <Text style={styles.foundLabel}>Phone: <Text style={styles.foundValue}>{request.donor?.phone || request.fulfilledBy?.phone || request.fulfilledByPhone || "Not available"}</Text></Text>

          <View style={{flexDirection:'row', marginTop:10}}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => {
              const phone = request.donor?.phone;
              if (phone) Linking.openURL(`tel:${phone}`);
            }}>
              <Text style={styles.actionText}>Call Donor</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} onPress={() => {
              // Open Google Maps to hospital coordinates
              const coords = request.location?.coordinates; // [lng, lat]
              if (coords && coords.length === 2) {
                const lat = coords[1];
                const lng = coords[0];
                const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
                Linking.openURL(url);
              }
            }}>
              <Text style={styles.actionText}>Get Directions</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      <Text style={{textAlign: 'center', color: '#999', fontSize: 10}}>Request Reference: {requestId}</Text>
      <View style={styles.statusBox}>
        <Text style={styles.statusTitle}>Current Status</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusColor[request.status] || "#95a5a6" }]}>
          <Text style={styles.statusText}>{request.status?.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.body}>
        {request.status === "pending" && (
          <>
            <ActivityIndicator size="large" color="#c62828" />
            <Text style={styles.searchingText}>Searching for nearby donors...</Text>
          </>
        )}
        {request.status === "fulfilled" && (
          <Text style={styles.successText}>✅ A donor has accepted your request!</Text>
        )}
        {request.status === "cancelled" && (
          <Text style={styles.cancelledText}>❌ This request has been cancelled.</Text>
        )}
      </View>

      <View style={styles.detailsCard}>
        <DetailRow label="Hospital" value={request.hospital} />
        <DetailRow label="Blood Group" value={request.bloodGroup} />
        <DetailRow label="Units" value={String(request.units)} />
        <DetailRow label="Urgency" value={request.urgencyLevel?.toUpperCase()} />
      </View>

      {request.status === "pending" && (
        <TouchableOpacity style={styles.cancelBtn} onPress={cancelSOS}>
          <Text style={styles.cancelText}>CANCEL EMERGENCY REQUEST</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function DetailRow({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || "—"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f7fa", padding: 20, justifyContent: "center" },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 15, fontSize: 16, color: "#666" },
  statusBox: { alignItems: "center", marginBottom: 30 },
  statusTitle: { fontSize: 14, color: "#7f8c8d", textTransform: 'uppercase', letterSpacing: 1 },
  statusBadge: { marginTop: 10, paddingHorizontal: 30, paddingVertical: 10, borderRadius: 25 },
  statusText: { color: "#fff", fontWeight: "bold", fontSize: 18 },
  body: { alignItems: "center", marginBottom: 40, minHeight: 100 },
  searchingText: { marginTop: 20, fontSize: 16, color: "#c62828", fontWeight: "600" },
  successText: { fontSize: 18, fontWeight: "bold", color: "#2ecc71", textAlign: 'center' },
  cancelledText: { fontSize: 16, fontWeight: "bold", color: "#e74c3c" },
  foundCard: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 16, elevation: 3 },
  foundTitle: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50', marginBottom: 8 },
  foundLabel: { color: '#7f8c8d', marginTop: 4 },
  foundValue: { color: '#2c3e50', fontWeight: '600' },
  actionBtn: { backgroundColor: '#c62828', padding: 10, borderRadius: 8, marginRight: 8 },
  actionText: { color: '#fff', fontWeight: 'bold' },
  detailsCard: { backgroundColor: "#fff", padding: 25, borderRadius: 20, elevation: 5, marginBottom: 30 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 15, borderBottomWidth: 0.5, borderBottomColor: '#eee', paddingBottom: 5 },
  label: { color: "#7f8c8d", fontSize: 14 },
  value: { color: "#2c3e50", fontWeight: "bold", fontSize: 15 },
  cancelBtn: { alignItems: "center", padding: 10 },
  cancelText: { color: "#c62828", fontWeight: "bold", textDecorationLine: "underline", fontSize: 13 },
});