import User from "../models/User.js";

// Admin: create user
export const createUser = async(req, res) => {
    try {
        const {
            username,
            password,
            email,
            role = "employee",
            status = "active",
        } = req.body;
        if (!username || !password)
            return res.status(400).json({ message: "username & password required" });

        const exists = await User.findOne({ username });
        if (exists)
            return res.status(400).json({ message: "Username already exists" });

        const user = new User({
            username,
            password_hash: password,
            email,
            role,
            status,
        });
        await user.save();
        res
            .status(201)
            .json({
                message: "User created",
                user: {
                    id: user._id,
                    username: user.username,
                    role: user.role,
                    status: user.status,
                },
            });
    } catch (err) {
        console.error("createUser error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

export const listUsers = async(req, res) => {
    try {
        const { role, status, page = 1, limit = 20, search } = req.query;
        const filter = {};
        if (role) filter.role = role;
        if (status) filter.status = status;
        if (search) filter.username = { $regex: search, $options: "i" };

        const skip = (Number(page) - 1) * Number(limit);
        const users = await User.find(filter)
            .select("-password_hash -refreshToken")
            .skip(skip)
            .limit(Number(limit));
        const total = await User.countDocuments(filter);

        res.json({
            data: users,
            meta: { total, page: Number(page), limit: Number(limit) },
        });
    } catch (err) {
        console.error("listUsers error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

export const getUser = async(req, res) => {
    try {
        const user = await User.findById(req.params.id).select(
            "-password_hash -refreshToken"
        );
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(user);
    } catch (err) {
        console.error("getUser error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

export const updateUser = async(req, res) => {
    try {
        const { username, email, role, status, password } = req.body;
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        if (username && username !== user.username) {
            const exists = await User.findOne({ username });
            if (exists)
                return res.status(400).json({ message: "Username already in use" });
            user.username = username;
        }
        if (email && email !== user.email) {
            const exists = await User.findOne({ email });
            if (exists)
                return res.status(400).json({ message: "Email already in use" });
            user.email = email;
        }

        if (role) user.role = role;
        if (status) user.status = status;
        if (password) user.password_hash = password;

        await user.save();
        res.json({
            message: "User updated",
            user: {
                id: user._id,
                username: user.username,
                role: user.role,
                status: user.status,
            },
        });
    } catch (err) {
        console.error("updateUser error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

export const setUserStatus = async(req, res) => {
    try {
        const { status } = req.body;
        if (!["active", "disabled"].includes(status))
            return res.status(400).json({ message: "Invalid status" });

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.status = status;
        await user.save();
        res.json({ message: `User ${status}` });
    } catch (err) {
        console.error("setUserStatus error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

export const assignRole = async(req, res) => {
    try {
        const { role } = req.body;
        if (!["admin", "manager", "employee"].includes(role))
            return res.status(400).json({ message: "Invalid role" });

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.role = role;
        await user.save();
        res.json({ message: "Role updated", role: user.role });
    } catch (err) {
        console.error("assignRole error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

export const deleteUser = async(req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json({ message: "User deleted" });
    } catch (err) {
        console.error("deleteUser error:", err);
        res.status(500).json({ message: "Server error" });
    }
};