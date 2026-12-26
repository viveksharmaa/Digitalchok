const jwt = require("jsonwebtoken");
const User = require("../models/User");

const verifyAuth = async (req, res, next) => {
    let decoded;

    try {
        const token = req.cookies?.accessToken;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Please login first",
            });
        }

        decoded = jwt.verify(
            token,
            process.env.ACCESS_TOKEN_SECRET
        );

        if (!decoded.userId || typeof decoded.userId !== "string") {
            return res.status(401).json({
                success: false,
                message: "Invalid user information in token",
            });
        }

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Access token expired",
                code: "ACCESS_TOKEN_EXPIRED",
            });
        }

        console.error("Authentication Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid authentication",
        });
    }

    try {
        const user = await User.findById(decoded.userId).select("role");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found",
            });
        }

        const role = String(user.role || "").trim().toLowerCase();

        if (!["customer", "provider", "admin"].includes(role)) {
            return res.status(403).json({
                success: false,
                message: "Invalid account role",
            });
        }

        req.user = {
            userId: user._id.toString(),
            role,
        };

        return next();

    } catch (error) {
        return next(error);
    }
};

module.exports = verifyAuth;