// export const requireRole = (...roles) => {
//     return (req, res, next) => {
//         const userRole = req.user;
//         if (!userRole || !roles.includes(userRole)) {
//             return res.status(403).json({ message: "Forbidden: insufficient permissions" });
//         }
//         next();
//     };
// };

export const requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        const userRole = req.user?.role;

        if (!userRole) {
            return res.status(401).json({ message: "Unauthorized: no role" });
        }

        if (!allowedRoles.includes(userRole)) {
            return res
                .status(403)
                .json({ message: "Forbidden: insufficient permissions" });
        }

        next();
    };
};