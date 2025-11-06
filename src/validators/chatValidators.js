import { body, param, query } from "express-validator";
import mongoose from "mongoose";

export const initiateDirectValidator = [
  body("peerId")
    .custom((v) => mongoose.Types.ObjectId.isValid(v))
    .withMessage("peerId must be a valid ObjectId"),
];

export const createGroupValidator = [
  body("name").isString().isLength({ min: 2 }),
  body("memberIds").isArray({ min: 2 }),
  body("memberIds.*")
    .custom((v) => mongoose.Types.ObjectId.isValid(v))
    .withMessage("Invalid member id"),
];

export const updateGroupValidator = [
  param("chatId").custom((v) => mongoose.Types.ObjectId.isValid(v)),
  body("addMembers").optional().isArray(),
  body("removeMembers").optional().isArray(),
];

export const getMessagesValidator = [
  param("chatId").custom((v) => mongoose.Types.ObjectId.isValid(v)),
  query("before")
    .optional()
    .custom((v) => mongoose.Types.ObjectId.isValid(v))
    .withMessage("Invalid message cursor"),
  query("limit").optional().isInt({ min: 1, max: 100 }),
];
