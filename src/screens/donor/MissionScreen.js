import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import API from '../../api/api';
import socket from '../../utils/socket';
import { Linking } from 'react-native';

export default function MissionScreen({ route, navigation }) {
  const requestId = route.params?.requestId;
  const routeRequest = route.params?.request || null;
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sendingArrival, setSendingArrival] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!requestId) {
      Alert.alert('Missing data', 'No mission request id provided');
      navigation.goBack();
      return;
    }
    // Use route-provided request if available to avoid 404 in DEV
    if (routeRequest) {
      setRequest(routeRequest);
      setLoading(false);
    }
    fetchRequest();

    // listen for socket updates for this request
    const handleUpdate = (payload) => {
      if (payload?.requestId === requestId) {
        setRequest((prev) => ({ ...(prev || {}), ...payload }));
      }
    };
    try { socket.on('sos-update', handleUpdate); socket.on('sos-accepted', handleUpdate); } catch (e) {}
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [requestId]);

  const fetchRequest = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/request/request/${requestId}`);
      setRequest(res.data);

      // Initialize countdown from expiresAt if available (in seconds)
      if (res.data?.expiresAt) {
        const expires = new Date(res.data.expiresAt).getTime();
        updateCountdown(expires);
        timerRef.current = setInterval(() => updateCountdown(expires), 1000);
      }
    } catch (e) {
      console.warn('Failed to load request', e.message || e);
      // If server returns 404 but we have a route-provided request, use it
      if (routeRequest) {
        setRequest(routeRequest);
      } else {
        Alert.alert('Error', 'Unable to load mission details');
        navigation.goBack();
      }
    } finally {
      setLoading(false);
    }
  };

  const updateCountdown = (expiresTs) => {
    const now = Date.now();
    const diff = Math.max(0, Math.floor((expiresTs - now) / 1000));
    setCountdown(diff);
    if (diff <= 0 && timerRef.current) {
      clearInterval(timerRef.current);
      // Notify recipient (best-effort) that donor didn't arrive
      try {
        socket.emit('donor-no-show', { requestId });
      } catch (e) {}
    }
  };

  const openMaps = () => {
    const coords = request?.location?.coordinates || request?.coords;
    if (coords && coords.length === 2) {
      const lat = coords[1];
      const lng = coords[0];
      const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
      Linking.openURL(url).catch((e) => Alert.alert('Could not open maps', String(e)));
    } else if (request?.hospital) {
      const q = encodeURIComponent(request.hospital);
      const url = `https://www.google.com/maps/search/?api=1&query=${q}`;
      Linking.openURL(url).catch((e) => Alert.alert('Could not open maps', String(e)));
    } else {
      Alert.alert('No location', 'No hospital coordinates available');
    }
  };

  const callRecipient = () => {
    const phone = request?.recipient?.phone || request?.recipientPhone || request?.phone;
    if (phone) Linking.openURL(`tel:${phone}`).catch((e) => Alert.alert('Could not open dialer', String(e)));
    else Alert.alert('No phone', 'Recipient phone not available');
  };

  const confirmArrival = async () => {
    if (!requestId) return;
    setSendingArrival(true);
    try {
      // Hit server endpoint which will emit to recipient
      await API.post('/request/arrived', { requestId });

      // Fallback immediate socket emit
      try { socket.emit('donor-arrived', { requestId, donorId: request?.fulfilledBy }); } catch (e) {}

      Alert.alert('Arrival confirmed', 'Recipient has been notified');
      // Optionally navigate back to dashboard or show completed UI
      navigation.navigate('DonorHome');
    } catch (e) {
      console.warn('Arrival confirmation failed', e.message || e);
      Alert.alert('Error', 'Unable to confirm arrival');
    } finally {
      setSendingArrival(false);
    }
  };

  const markComplete = async () => {
    if (!requestId) return;
    try {
      await API.post('/request/complete', { requestId });
      // notify both parties
      socket.emit('sos-completed', { requestId });
      Alert.alert('Marked complete', 'Thanks for donating');
      navigation.navigate('DonorHome');
    } catch (e) {
      console.warn('Complete failed', e.message || e);
      Alert.alert('Error', 'Unable to mark donation complete');
    }
  };

  if (loading || !request) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#c62828" />
        <Text style={{ marginTop: 12 }}>Loading mission...</Text>
      </View>
    );
  }

  const minutes = countdown ? Math.floor(countdown / 60) : null;
  const seconds = countdown ? countdown % 60 : null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mission: Deliver to</Text>
      <Text style={styles.hospital}>{request.hospital || 'Unknown Hospital'}</Text>
      <Text style={styles.urgency}>Urgency: {(request.urgencyLevel || 'high').toUpperCase()}</Text>
      {request.notes ? <Text style={styles.notes}>Notes: {request.notes}</Text> : null}

      <View style={{ flexDirection: 'row', marginTop: 18 }}>
        <TouchableOpacity style={styles.primaryBtn} onPress={openMaps}>
          <Text style={styles.primaryText}>Get Directions</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.primaryBtn} onPress={callRecipient}>
          <Text style={styles.primaryText}>Call Recipient</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.arrivalBtn} onPress={confirmArrival} disabled={sendingArrival}>
        <Text style={styles.arrivalText}>{sendingArrival ? 'Confirming...' : "I HAVE ARRIVED"}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.completeBtn} onPress={markComplete}>
        <Text style={styles.completeText}>Mark as Donated</Text>
      </TouchableOpacity>

      {countdown !== null && (
        <Text style={styles.timer}>Time remaining: {minutes}:{seconds !== null ? (seconds < 10 ? `0${seconds}` : seconds) : '00'}</Text>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f7fa' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 14, color: '#7f8c8d', textTransform: 'uppercase' },
  hospital: { fontSize: 22, fontWeight: '700', color: '#2c3e50', marginTop: 6 },
  urgency: { marginTop: 8, color: '#c62828', fontWeight: '700' },
  notes: { marginTop: 8, color: '#333' },
  primaryBtn: { backgroundColor: '#c62828', padding: 12, borderRadius: 10, marginRight: 10 },
  primaryText: { color: '#fff', fontWeight: '700' },
  arrivalBtn: { marginTop: 20, backgroundColor: '#2ecc71', padding: 14, borderRadius: 12, alignItems: 'center' },
  arrivalText: { color: '#fff', fontWeight: '700' },
  completeBtn: { marginTop: 12, alignItems: 'center' },
  completeText: { color: '#2c3e50', fontWeight: '700' },
  timer: { marginTop: 16, color: '#7f8c8d' },
});