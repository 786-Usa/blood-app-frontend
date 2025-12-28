import { io } from "socket.io-client";
import { Platform } from "react-native";

// Pick a sensible default depending on environment.
// Metro in your logs uses host 192.168.1.2 — use it as the default to avoid timeout.
// If you're on a different machine/network, replace this with your PC LAN IP.
const SOCKET_URL = "http://192.168.1.2:8000";

// Create socket with reconnection options and websocket transport
const socket = io(SOCKET_URL, {
  // Allow polling first, then websocket - some networks/devices block websockets
  transports: ["polling", "websocket"],
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  timeout: 20000,
});

// Centralized diagnostic logging for connection lifecycle
socket.on("connect", () => console.log("[socket] connected", socket.id));
socket.on("connect_error", (err) => {
  try {
    console.log("[socket] connect_error", JSON.stringify({ message: err.message, stack: err.stack }));
  } catch (e) {
    console.log("[socket] connect_error", err);
  }
});
socket.on("connect_timeout", () => console.log("[socket] connect_timeout"));
socket.on("reconnect_attempt", (n) => console.log("[socket] reconnect_attempt", n));
socket.on("reconnect_failed", () => console.log("[socket] reconnect_failed"));
socket.on("reconnect", (n) => console.log("[socket] reconnect", n));
socket.on("disconnect", (reason) => console.log("[socket] disconnect", reason));

export default socket;