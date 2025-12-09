const { io } = require("socket.io-client");

// Connect to Sender server socket
const socket = io("http://localhost:8000");

socket.on("connect", () => {
  console.log("Receiver connected:", socket.id);
});

socket.on("userLogin", (data) => {
  console.log("Login Event Received:", data);
});

socket.on("orderUpdated", (data) => {
  console.log("Order Update Received:", data);
});

socket.on("disconnect", () => {
  console.log("Receiver disconnected");
});
