import express from "express";
import { register, login, refreshToken, logout } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register); // open self-register (or restrict)
router.post("/login", login);
router.get("/refresh", refreshToken); // returns new access token (cookie-based)
router.post("/logout", logout);

export default router;