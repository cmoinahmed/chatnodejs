import { Router } from "express";
import { auth } from "../middleware/auth.js";
import {
  getMyChats,
  initiateDirect,
  createGroup,
  updateGroup,
  getMessages,
} from "../controllers/chatController.js";
import { validationResult } from "express-validator";
import {
  initiateDirectValidator,
  createGroupValidator,
  updateGroupValidator,
  getMessagesValidator,
} from "../validators/chatValidators.js";

const router = Router();
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ success: false, errors: errors.array() });
  next();
};

router.use(auth);

router.get("/", getMyChats);
router.post("/initiate", initiateDirectValidator, validate, initiateDirect);
router.post("/create-group", createGroupValidator, validate, createGroup);
router.patch("/:chatId", updateGroupValidator, validate, updateGroup);
router.get("/:chatId/messages", getMessagesValidator, validate, getMessages);

export default router;
