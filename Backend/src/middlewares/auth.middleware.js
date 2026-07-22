const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const { client } = require("../config/redis");

async function authMiddleware(req, res, next) {
    try {
        const cookieToken = req.cookies.token;

        const bearerToken = req.headers.authorization?.startsWith("Bearer ")
            ? req.headers.authorization.split(" ")[1]
            : null;

        const token = cookieToken || bearerToken;

        if (!token) {
            return res.status(401).json({ message: "unauthorized" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        let user = await client.get(`user:${decoded.id}`);

        if (!user) {
            user = await User.findById(decoded.id).select("role tokenVersion banned");

            if (!user) {
                return res.status(401).json({ message: "user not found" });
            }

            await client.set(`user:${decoded.id}`, JSON.stringify(user), { EX: 300 });
        } else {
            user = JSON.parse(user);
        }

        if (user.banned) {
            return res.status(403).json({ message: "account suspended" });
        }

        if (user.tokenVersion !== decoded.tokenVersion) {
            return res.status(401).json({ message: "session expired, login again" });
        }

        req.user = {
            id: decoded.id,
            role: user.role
        };

        next();

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ message: "token expired" });
        }
        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({ message: "invalid token" });
        }
        return res.status(500).json({ message: "internal server error" });
    }
}

module.exports = authMiddleware;