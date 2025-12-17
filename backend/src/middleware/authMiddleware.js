import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Verify access token from Authorization header
export const verifyJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) return res.status(401).json({ message: "No token provided" });

    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        req.user = { id: decoded.id, role: decoded.role };
        return next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};

// Optionally load current user from DB for richer context
export const loadCurrentUser = async(req, res, next) => {
    if (!req.user?.id) return next();
    try {
        const user = await User.findById(req.user.id).select("-password_hash -refreshToken");
        req.currentUser = user || null;
    } catch (err) {
        req.currentUser = null;
    }
    return next();
};