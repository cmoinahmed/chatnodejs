import Chat from "../models/Chat.js";
import Message from "../models/Message.js";

export const sendMessageHttp = async (req, res) => {
  const { chatId, text, attachments = [] } = req.body;
  if (!chatId)
    return res.status(400).json({ success: false, message: "chatId required" });
  if (!text && (!attachments || attachments.length === 0))
    return res
      .status(400)
      .json({ success: false, message: "text or attachment required" });

  const chat = await Chat.findById(chatId);
  if (!chat)
    return res.status(404).json({ success: false, message: "Chat not found" });
  if (!chat.members.map(String).includes(String(req.user._id))) {
    return res.status(403).json({ success: false, message: "Forbidden" });
  }

  const msg = await Message.create({
    chat: chat._id,
    sender: req.user._id,
    text,
    attachments,
  });

  chat.lastMessage = msg._id;
  await chat.save();

  // Socket broadcast occurs in socket layer; HTTP returns the created message
  return res.status(201).json({ success: true, message: msg });
};

export const markRead = async (req, res) => {
  const { messageId } = req.params;
  const msg = await Message.findById(messageId).populate("chat");
  if (!msg)
    return res
      .status(404)
      .json({ success: false, message: "Message not found" });

  const isMember = msg.chat.members.map(String).includes(String(req.user._id));
  if (!isMember)
    return res.status(403).json({ success: false, message: "Forbidden" });

  const already = msg.readBy.find(
    (r) => String(r.user) === String(req.user._id)
  );
  if (!already) {
    msg.readBy.push({ user: req.user._id, at: new Date() });
    await msg.save();
  }
  return res.json({ success: true });
};
