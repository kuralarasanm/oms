import User from "../models/User.js";
import jwt from "jsonwebtoken";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/generateTokens.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const register = async (req, res) => {
  try {
    const { username, password, email, role } = req.body;
    if (!username || !password)
      return res
        .status(400)
        .json({ message: "username and password required" });

    const exists = await User.findOne({ username });
    if (exists)
      return res.status(400).json({ message: "Username already exists" });

    const user = new User({
      username,
      password_hash: password,
      email,
      role,
    });
    await user.save();

    res.status(201).json({
      message: "User registered",
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
        status: user.status,
      },
    });
  } catch (err) {
    console.error("register error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// export const login = async(req, res) => {
//     try {
//         const { username, password } = req.body;
//         if (!username || !password)
//             return res
//                 .status(400)
//                 .json({ message: "username and password required" });

//         const user = await User.findOne({ username });
//         if (!user) return res.status(400).json({ message: "Invalid credentials" });

//         const matched = await user.comparePassword(password);
//         if (!matched)
//             return res.status(400).json({ message: "Invalid credentials" });

//         if (user.status !== "active")
//             return res.status(403).json({ message: "User account disabled" });

//         const accessToken = generateAccessToken(user);
//         const refreshToken = generateRefreshToken(user);

//         user.refreshToken = refreshToken;
//         user.loginHistory.push({ ip: req.ip });
//         await user.save();

//         res.cookie("refreshToken", refreshToken, cookieOptions);
//         res.json({
//             message: "Login successful",
//             accessToken,
//             user: {
//                 id: user._id,
//                 username: user.username,
//                 role: user.role,
//                 status: user.status,
//             },
//         });
//     } catch (err) {
//         console.error("login error:", err);
//         res.status(500).json({ message: "Server error" });
//     }
// };

// export const login = async (req, res) => {
//   try {
//     const { identifier, password } = req.body;

//     if (!identifier || !password) {
//       return res
//         .status(400)
//         .json({ message: "Email/Username and password required" });
//     }

//     // 🔑 Find by username OR email
//     const user = await User.findOne({
//       $or: [{ username: identifier }, { email: identifier }],
//     });

//     if (!user) return res.status(400).json({ message: "Invalid credentials" });

//     const matched = await user.comparePassword(password);
//     if (!matched)
//       return res.status(400).json({ message: "Invalid credentials" });

//     if (user.status !== "active")
//       return res.status(403).json({ message: "User account disabled" });

//     const accessToken = generateAccessToken(user);
//     const refreshToken = generateRefreshToken(user);

//     user.refreshToken = refreshToken;
//     user.loginHistory.push({ ip: req.ip });
//     await user.save();

//     res.cookie("refreshToken", refreshToken, cookieOptions);

//     res.json({
//       message: "Login successful",
//       accessToken,
//       user: {
//         id: user._id,
//         username: user.username,
//         email: user.email,
//         role: user.role,
//         status: user.status,
//       },
//     });
//   } catch (err) {
//     console.error("login error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

export const login = async (req, res) => {
  try {
    const { identifier, username, email, password } = req.body;

    const loginValue = identifier || username || email;

    if (!loginValue || !password) {
      return res
        .status(400)
        .json({ message: "Email/Username and password required" });
    }

    const user = await User.findOne({
      $or: [{ username: loginValue }, { email: loginValue }],
    });

    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const matched = await user.comparePassword(password);
    if (!matched)
      return res.status(400).json({ message: "Invalid credentials" });

    if (user.status !== "active")
      return res.status(403).json({ message: "User account disabled" });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = refreshToken;
    user.loginHistory.push({ ip: req.ip });
    await user.save();

    res.cookie("refreshToken", refreshToken, cookieOptions);

    res.json({
      message: "Login successful",
      accessToken,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (err) {
    console.error("login error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return res.status(401).json({ message: "No refresh token" });

    const user = await User.findOne({ refreshToken: token });
    if (!user)
      return res.status(403).json({ message: "Invalid refresh token" });

    try {
      const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
      if (decoded.id !== user._id.toString()) {
        user.refreshToken = "";
        await user.save();
        return res.status(403).json({ message: "Token payload mismatch" });
      }

      // rotate refresh token
      const newAccessToken = generateAccessToken(user);
      const newRefreshToken = generateRefreshToken(user);

      user.refreshToken = newRefreshToken;
      await user.save();

      res.cookie("refreshToken", newRefreshToken, cookieOptions);
      return res.json({ accessToken: newAccessToken });
    } catch (err) {
      user.refreshToken = "";
      await user.save();
      return res
        .status(403)
        .json({ message: "Refresh token expired or invalid" });
    }
  } catch (err) {
    console.error("refresh error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const logout = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      const user = await User.findOne({ refreshToken: token });
      if (user) {
        user.refreshToken = "";
        await user.save();
      }
    }
    res.clearCookie("refreshToken", { path: "/" });
    return res.json({ message: "Logged out" });
  } catch (err) {
    console.error("logout error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
