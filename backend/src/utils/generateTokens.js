// import jwt from "jsonwebtoken";

// export const generateAccessToken = (user) => {
//     return jwt.sign({ id: user._id, role: user.role },
//         process.env.ACCESS_TOKEN_SECRET, { expiresIn: "15m" }
//     );
// };

// export const generateRefreshToken = (user) => {
//     return jwt.sign({ id: user._id },
//         process.env.REFRESH_TOKEN_SECRET, { expiresIn: "7d" }
//     );
// };

import jwt from "jsonwebtoken";

export const generateAccessToken = (user) => {
    const payload = { id: user._id.toString(), role: user.role };
    return jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
    });
};

export const generateRefreshToken = (user) => {
    const payload = { id: user._id.toString() };
    return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
    });
};