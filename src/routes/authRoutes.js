import { Router } from "express";
import { register, login, me } from "../controllers/authController.js";
import {
  registerValidator,
  loginValidator,
} from "../validators/authValidators.js";
import { validationResult } from "express-validator";
import { auth } from "../middleware/auth.js";

const router = Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ success: false, errors: errors.array() });
  next();
};

router.post("/register", registerValidator, validate, register);
router.post("/login", loginValidator, validate, login);
router.get("/me", auth, me);

export default router;
