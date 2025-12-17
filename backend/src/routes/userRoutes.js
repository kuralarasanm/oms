import express from "express";
import {
  createUser,
  listUsers,
  getUser,
  updateUser,
  setUserStatus,
  assignRole,
  deleteUser,
} from "../controllers/userController.js";
import { verifyJWT } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Admin only
router.get("/admin", verifyJWT, requireRole("admin"), (req, res) => {
  res.json({
    message: "Welcome Admin",
    user: req.user,
  });
});

// Admin-only endpoints
router.post("/", verifyJWT, requireRole("admin"), createUser);
router.get("/", verifyJWT, requireRole("admin"), listUsers);
router.get("/:id", verifyJWT, requireRole("admin"), getUser);
router.put("/:id", verifyJWT, requireRole("admin"), updateUser);
router.patch("/:id/status", verifyJWT, requireRole("admin"), setUserStatus);
router.patch("/:id/role", verifyJWT, requireRole("admin"), assignRole);
router.delete("/:id", verifyJWT, requireRole("admin"), deleteUser);

export default router;
