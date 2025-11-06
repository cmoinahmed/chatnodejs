import { body, param } from "express-validator";
import mongoose from "mongoose";

export const sendMessageValidator = [
  body("chatId").custom((v) => mongoose.Types.ObjectId.isValid(v)),
  body("text").optional().isString().isLength({ min: 1 }),
  body("attachments").optional().isArray(),
];

export const markReadValidator = [
  param("messageId").custom((v) => mongoose.Types.ObjectId.isValid(v)),
];
