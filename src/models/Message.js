import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    url: String,
    type: { type: String, enum: ["image", "video", "file", "audio"] },
    name: String,
    size: Number,
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    chat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "chat",
      index: true,
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    text: { type: String, trim: true },
    attachments: [attachmentSchema],
    deliveredTo: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "user" },
        at: { type: Date, default: Date.now },
      },
    ],
    readBy: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "user" },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

messageSchema.index({ chat: 1, createdAt: -1 });

export default mongoose.model("message", messageSchema);
