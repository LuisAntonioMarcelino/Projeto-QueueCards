import { Router } from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  meUser,
  deleteAccountUser,
  verifyEmailUser,
  resendVerificationUser,
} from "../controllers/userController.js";
import {
  validateRegister,
  validateLogin,
} from "../middlewares/validators/userValidator.js";
import { authMiddleware } from "../middlewares/auth.js";

const router = Router();

router.post("/register", validateRegister, registerUser);
router.post("/login", validateLogin, loginUser);
router.post("/verify", verifyEmailUser);
router.post("/resend-verification", resendVerificationUser);
router.post("/logout", authMiddleware, logoutUser);
router.get("/me", authMiddleware, meUser);
router.delete("/account", authMiddleware, deleteAccountUser);

export default router;
