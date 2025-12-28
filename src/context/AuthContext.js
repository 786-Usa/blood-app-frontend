import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../api/api";
import socket from "../utils/socket";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUserState] = useState(null); // Rename to avoid confusion
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // BUG FIX: Helper function to update user state AND storage
  const setUser = async (userData) => {
    try {
      if (userData) {
        setUserState(userData);
        await AsyncStorage.setItem("user", JSON.stringify(userData));
      }
    } catch (error) {
      console.error("Storage Update Error:", error);
    }
  };

  // Sync Socket when user changes
  useEffect(() => {
    if (!user?._id) return;

    const joinRooms = () => {
      try {
        socket.emit("join-user", user._id);
        console.log("Socket: Joined room", user._id);

        if (user.role === "donor") {
          socket.emit("join-room", "donors");
          console.log("Socket: Joined common room 'donors'");
          if (user.bloodGroup) {
            const bgRoom = `blood-${user.bloodGroup
              .replace("+", "plus")
              .replace("-", "minus")}`;
            socket.emit("join-room", bgRoom);
            console.log("Socket: Joined blood group room", bgRoom);
          }
        }
      } catch (e) {
        console.warn("Socket join error", e.message || e);
      }
    };

    const connectHandler = () => {
      console.log("Socket connected event in AuthContext", socket.id);
      joinRooms();
    };

    // If socket already connected, join immediately; otherwise wait for connect
    if (socket.connected) {
      joinRooms();
    } else {
      socket.on("connect", connectHandler);
    }

    return () => {
      socket.off("connect", connectHandler);
    };
  }, [user]);

  // Load Auth State on Startup
  useEffect(() => {
    const loadAuth = async () => {
      try {
        const storedToken = await AsyncStorage.getItem("token");
        const storedUser = await AsyncStorage.getItem("user");

        if (storedToken && storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setToken(storedToken);
          setUserState(parsedUser); // Initial load without re-setting storage
          API.defaults.headers.common[
            "Authorization"
          ] = `Bearer ${storedToken}`;
        }
      } catch (error) {
        console.error("Auth Load Error:", error);
      } finally {
        setLoading(false);
      }
    };
    loadAuth();
  }, []);

  const login = async (phone, password, latitude, longitude) => {
    const res = await API.post("/auth/login", {
      phone,
      password,
      latitude,
      longitude,
    });
    const { token: newToken, user: userData } = res.data;

    setToken(newToken);
    setUserState(userData);
    API.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;

    await AsyncStorage.setItem("token", newToken);
    await AsyncStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = async () => {
    setUserState(null);
    setToken(null);
    delete API.defaults.headers.common["Authorization"];
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("user");
    socket.disconnect();
  };

  return (
    // FIX: value mein 'setUser' add kiya gaya hai
    <AuthContext.Provider
      value={{ user, token, setUser, login, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
