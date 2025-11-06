import mongoose from "mongoose";
import Chat from "../models/Chat.js";
import Message from "../models/Message.js";

export const getMyChats = async (req, res) => {
  const chats = await Chat.find({ members: req.user._id })
    .sort({ updatedAt: -1 })
    .populate({ path: "members", select: "name avatar" })
    .populate({
      path: "lastMessage",
      populate: { path: "sender", select: "name avatar" },
    })
    .lean();

  return res.json({ success: true, chats });
};

export const initiateDirect = async (req, res) => {
  const { peerId } = req.body;
  if (!peerId)
    return res.status(400).json({ success: false, message: "peerId required" });

  const members = [req.user._id, new mongoose.Types.ObjectId(peerId)].sort();
  let chat = await Chat.findOne({ type: "DIRECT", members });

  if (!chat) {
    chat = await Chat.create({
      type: "DIRECT",
      members,
      createdBy: req.user._id,
    });
  }

  const populated = await Chat.findById(chat._id)
    .populate({ path: "members", select: "name avatar" })
    .populate({
      path: "lastMessage",
      populate: { path: "sender", select: "name avatar" },
    });

  return res.status(201).json({ success: true, chat: populated });
};

export const createGroup = async (req, res) => {
  const { name, memberIds, avatar } = req.body;
  if (!name || !Array.isArray(memberIds) || memberIds.length < 2) {
    return res
      .status(400)
      .json({ success: false, message: "name & 2+ members required" });
  }

  const members = Array.from(new Set([...memberIds, String(req.user._id)])).map(
    (id) => new mongoose.Types.ObjectId(id)
  );

  const chat = await Chat.create({
    type: "GROUP",
    name,
    avatar,
    members,
    admins: [req.user._id],
    createdBy: req.user._id,
  });

  const populated = await Chat.findById(chat._id).populate(
    "members",
    "name avatar"
  );
  return res.status(201).json({ success: true, chat: populated });
};

export const updateGroup = async (req, res) => {
  const { chatId } = req.params;
  const { name, avatar, addMembers = [], removeMembers = [] } = req.body;

  const chat = await Chat.findById(chatId);
  if (!chat || chat.type !== "GROUP")
    return res.status(404).json({ success: false, message: "Group not found" });

  if (!chat.admins.map(String).includes(String(req.user._id))) {
    return res
      .status(403)
      .json({ success: false, message: "Only admins can update group" });
  }

  if (name) chat.name = name;
  if (avatar) chat.avatar = avatar;

  if (addMembers.length) {
    const ids = addMembers.map((id) => new mongoose.Types.ObjectId(id));
    chat.members = Array.from(
      new Set([...chat.members.map(String), ...ids.map(String)])
    ).map((id) => new mongoose.Types.ObjectId(id));
  }
  if (removeMembers.length) {
    const removeSet = new Set(removeMembers.map(String));
    chat.members = chat.members.filter((m) => !removeSet.has(String(m)));
    chat.admins = chat.admins.filter((m) => !removeSet.has(String(m)));
  }

  await chat.save();
  const populated = await Chat.findById(chat._id).populate(
    "members",
    "name avatar"
  );
  return res.json({ success: true, chat: populated });
};

export const getMessages = async (req, res) => {
  const { chatId } = req.params;
  const { before, limit = 30 } = req.query;

  const chat = await Chat.findById(chatId);
  if (!chat)
    return res.status(404).json({ success: false, message: "Chat not found" });
  if (!chat.members.map(String).includes(String(req.user._id))) {
    return res.status(403).json({ success: false, message: "Forbidden" });
  }

  const q = { chat: chatId };
  if (before) q._id = { $lt: new mongoose.Types.ObjectId(before) };

  const messages = await Message.find(q)
    .sort({ _id: -1 })
    .limit(Math.min(parseInt(limit, 10), 100))
    .populate("sender", "name avatar")
    .lean();

  return res.json({ success: true, messages });
};
