import { Router } from "express";
import authRoutes from "./authRoutes.js";
import chatsRoutes from "./chatsRoutes.js";
import messagesRoutes from "./messagesRoutes.js";

const router = Router();

router.get("/health", (req, res) => res.json({ success: true, status: "ok" }));
router.use("/auth", authRoutes);
router.use("/chats", chatsRoutes);
router.use("/messages", messagesRoutes);

export default router;
