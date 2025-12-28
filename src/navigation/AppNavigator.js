import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";

// --- Auth Screens ---
import LoginScreen from "../screens/auth/LoginScreen.js";
import RegisterScreen from "../screens/auth/RegisterScreen.js";

// --- Donor Screens ---
import DonorDashboard from "../screens/donor/DonorDashboard.js";
import MissionScreen from "../screens/donor/MissionScreen";

// --- Recipient Screens ---
import RecipientDashboard from "../screens/recipient/RecipientDashboard.js";

// --- Common & SOS Screens ---
import CreateSOSScreen from "../screens/sos/CreateSOSScreen.js";
import SOSStatusScreen from "../screens/sos/SOSStatusScreen.js";
// import MyRequestsScreen from "../screens/sos/MyRequestsScreen.js";

// --- User Screens ---
import HomeScreen from "../screens/user/HomeScreen.js";
import DonationHistoryScreen from "../screens/user/DonationHistoryScreen.js";
import EligibilityScreen from "../screens/user/EligibilityScreen.js";
import ProfileScreen from "../screens/user/ProfileScreen.js";
import MapScreen from "../screens/user/MapScreen.js";
import HospitalsScreen from "../screens/recipient/HospitalsScreen.js";

// --- Admin Screens ---
import AdminDashboard from "../screens/admin/AdminDashboard.js";

// --- Components ---
import SOSAlertModal from "../components/SOSAlertModal.js";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { user, token, loading } = useAuth();

  if (loading) return null;

  return (
    <>
          {/* Real-time SOS Alert Modal - Donors dono ke liye agar token ho */}
      {token && user?.role !== "admin" && user?.role !== "recipient"  && <SOSAlertModal />}
      <Stack.Navigator
        screenOptions={{
          headerShown: true,
          headerStyle: { backgroundColor: "#c62828" },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "bold" },
        }}
      >
        {!token ? (
          // 1. AUTH STACK (No Token)
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ headerShown: false }}
            />
          </>
        ) : user?.role === "admin" ? (
          // 2. ADMIN STACK
          <>
            <Stack.Screen
              name="AdminDashboard"
              component={AdminDashboard}
              options={{ title: "Admin Panel" }}
            />
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </>
        ) : (
          // 3. USER STACK (Donor or Recipient)
          <>
            {/* Role-Based Dashboard Selection */}
            {user?.role === "donor" ? (
              <Stack.Screen
                name="DonorHome"
                component={DonorDashboard}
                options={{ title: "Donor Dashboard" }}
              />
            ) : (
              <Stack.Screen
                name="RecipientHome"
                component={RecipientDashboard}
                options={{ title: "Recipient Dashboard" }}
              />
            )}
            {/* Common Screens accessible by both Donor & Recipient */}
            <Stack.Screen
              name="MapScreen"
              component={MapScreen}
              options={{ title: "Nearby Donors" }}
            />
            <Stack.Screen
              name="CreateSOS"
              component={CreateSOSScreen}
              options={{ title: "Request Emergency" }}
            />
            <Stack.Screen
              name="SOSStatus"
              component={SOSStatusScreen}
              options={{ title: "SOS Status" }}
            />
            <Stack.Screen
              name="Mission"
              component={MissionScreen}
              options={{ title: "Mission" }}
            />
            {/* <Stack.Screen name="MyRequests" component={MyRequestsScreen} /> */}
            <Stack.Screen
              name="DonationHistory"
              component={DonationHistoryScreen}
              options={{ title: "My History" }}
            />
            <Stack.Screen
              name="Eligibility"
              component={EligibilityScreen}
              options={{ title: "Check Eligibility" }}
            />
            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ title: "My Profile" }}
            />
            {/* // AppNavigator.js mein aisa hona chahiye: */}
            <Stack.Screen name="Hospitals" component={HospitalsScreen} />
          </>
        )}
      </Stack.Navigator>


    </>
  );
}
