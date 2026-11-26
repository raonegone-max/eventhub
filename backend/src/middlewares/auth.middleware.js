
const userModel = require("../models/user.model");
const { effectiveRole } = require("../utils/access");
const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model");

async function authUser(req, res, next) {

    try {

        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({
                message: "Not logged in."
            });
        }

        let decoded;

        try {

            decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

        } catch (err) {

            return res.status(401).json({
                message: "Invalid or expired token."
            });

        }

        const isTokenBlacklisted =
            await tokenBlacklistModel.findOne({ token });

        if (isTokenBlacklisted) {
            return res.status(401).json({
                message: "Token is invalid."
            });
        }

        const user = await userModel.findById(decoded.id)
            .select('name role organizerStatus');

        if (!user) {
            return res.status(401).json({
                message: "Account not found."
            });
        }

        req.user = {
            id: String(user._id),
            name: user.name,
            role: effectiveRole(user)
        };

        next();

    } catch (err) {

        console.error("Authentication error:", err.message);

        return res.status(500).json({
            message: "Something went wrong during authentication."
        });

    }

}

module.exports = {
    authUser
};
