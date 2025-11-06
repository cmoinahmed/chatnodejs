import jwt from "jsonwebtoken";
import Chat from "../models/Chat.js";
import Message from "../models/Message.js";

export const registerChatNamespace = (io) => {
  const nsp = io.of("/chat");

  // Auth middleware for socket namespace
  nsp.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace("Bearer ", "");
      if (!token) return next(new Error("No token"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  nsp.on("connection", (socket) => {
    const me = socket.userId;

    socket.on("chats:join", async () => {
      const chatIds = await Chat.find({ members: me }).distinct("_id");
      chatIds.forEach((id) => socket.join(String(id)));
      socket.emit("chats:joined", { chatIds });
    });

    socket.on(
      "message:send",
      async ({ chatId, text, attachments = [] }, cb) => {
        try {
          if (!chatId || (!text && attachments.length === 0))
            throw new Error("Invalid payload");

          const chat = await Chat.findById(chatId);
          if (!chat || !chat.members.map(String).includes(String(me)))
            throw new Error("Forbidden");

          const msg = await Message.create({
            chat: chatId,
            sender: me,
            text,
            attachments,
          });
          chat.lastMessage = msg._id;
          await chat.save();

          const populated = await Message.findById(msg._id).populate(
            "sender",
            "name avatar"
          );
          nsp.to(String(chatId)).emit("message:new", { message: populated });

          cb && cb({ ok: true, message: populated });
        } catch (err) {
          cb && cb({ ok: false, error: err.message });
        }
      }
    );

    socket.on("typing:start", ({ chatId }) =>
      nsp.to(String(chatId)).emit("typing", { chatId, userId: me })
    );
    socket.on("typing:stop", ({ chatId }) =>
      nsp.to(String(chatId)).emit("stopTyping", { chatId, userId: me })
    );

    socket.on("message:read", async ({ messageId }) => {
      const msg = await Message.findById(messageId).populate("chat");
      if (!msg) return;
      const isMember = msg.chat.members.map(String).includes(String(me));
      if (!isMember) return;

      if (!msg.readBy.find((r) => String(r.user) === String(me))) {
        msg.readBy.push({ user: me, at: new Date() });
        await msg.save();
        nsp
          .to(String(msg.chat._id))
          .emit("message:readBy", { messageId, userId: me, at: new Date() });
      }
    });
  });
};
