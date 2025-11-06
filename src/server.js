import "dotenv/config";
import fs from "fs";
import http from "http";
import https from "https";
import { Server as SocketIOServer } from "socket.io";
import mongooseConnection from "./config/db.js";
import app from "./app.js";
import Messages from "./models/Message.js";
import Chats from "./models/Chat.js";

const PORT = process.env.PORT || 4000;
const DEPLOY_ENV = process.env.DEPLOY_ENV || "local";

// Connect to MongoDB
mongooseConnection();

// --- Create HTTP/HTTPS server ---
let server;

if (DEPLOY_ENV === "prod") {
  const sslOptions = {
    key: fs.readFileSync(process.env.SSL_KEY_PATH),
    cert: fs.readFileSync(process.env.SSL_CRT_PATH),
  };
  server = https.createServer(sslOptions, app);
  console.log("✅ HTTPS mode enabled (production)");
} else {
  server = http.createServer(app);
  console.log("⚙️ HTTP mode enabled (local/dev)");
}

// --- Initialize Socket.IO ---
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.CORS_ORIGINS?.split(",") || "*",
    methods: ["GET", "POST"],
  },
});

// --- Socket.IO Logic ---
io.on("connection", (socket) => {
  console.log("🔌 User connected:", socket.id);

  socket.on("join-chat", (chatId) => {
    socket.join(chatId);
    console.log(`User joined chat room: ${chatId}`);
  });

  socket.on("send-message", async ({ chatId, senderId, text }) => {
    try {
      if (!chatId || !senderId || !text) return;

      const newMessage = await Messages.create({ chatId, sender: senderId, text });

      await Chats.findByIdAndUpdate(chatId, {
        lastMessage: text,
        lastMessageTime: new Date(),
      });

      io.to(chatId).emit("receive-message", newMessage);
    } catch (error) {
      console.error("❌ Error sending message:", error.message);
      socket.emit("message_error", { msg: "Failed to send message" });
    }
  });

  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
  });
});

// --- Start Server ---
server.listen(PORT, () => {
  console.log("───────────────────────────────");
  console.log(`🌍 Environment : ${DEPLOY_ENV}`);
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`💬 Socket.IO active and listening...`);
  console.log("───────────────────────────────");
});
