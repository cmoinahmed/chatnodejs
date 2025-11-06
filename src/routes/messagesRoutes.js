import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { sendMessageHttp, markRead } from "../controllers/messageController.js";
import { validationResult } from "express-validator";
import {
  sendMessageValidator,
  markReadValidator,
} from "../validators/messageValidators.js";

const router = Router();
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ success: false, errors: errors.array() });
  next();
};

router.use(auth);

router.post("/", sendMessageValidator, validate, sendMessageHttp);
router.post("/:messageId/mark-read", markReadValidator, validate, markRead);

export default router;
