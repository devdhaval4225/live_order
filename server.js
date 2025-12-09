require("dotenv").config();
require("./database/connection");
const express = require("express");
const cors = require("cors")
const http = require("http");
const app = express();
const cookiesParser = require("cookie-parser");
const { Server } = require("socket.io");

const port = process.env.PORT || 8000;

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

io.on("connection", (socket) => {
  console.log("Sender: Client connected", socket.id);
});

global.io = io;

app.use(express.urlencoded({extended: false}));
app.use(cookiesParser());
app.use(express.json());
app.use(cors());

app.use('/api/auth', require("./routes/users.routes"));
app.use('/api/orders', require("./routes/order.routes"));


server.listen(port, () => {
    console.log(`Server Running At PORT : ${port}`);
});