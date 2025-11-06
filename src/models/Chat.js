import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["DIRECT", "GROUP"], required: true },
    name: { type: String, trim: true }, // GROUP only
    avatar: { type: String },
    members: [
      { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    ],
    admins: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }], // GROUP admins
    lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: "message" },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
  },
  { timestamps: true }
);

// Avoid duplicate DIRECT chats (same 2 members in sorted order)
chatSchema.index(
  { type: 1, members: 1 },
  { unique: true, partialFilterExpression: { type: "DIRECT" } }
);

export default mongoose.model("chat", chatSchema);
