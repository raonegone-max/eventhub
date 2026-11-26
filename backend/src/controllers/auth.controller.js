
const { publicUser, effectiveRole } = require('../utils/access');
const userModel = require('../models/user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const tokenBlacklistModel = require('../models/blacklist.model');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID
);

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production'
        ? 'none'
        : 'lax'
};

// REGISTER USER

async function registerUserController(req, res) {

    try {

        const { name, email, password } = req.body;

        if (!name || !email || !password) {

            return res.status(400).json({
                message: "Please provide username, email and password"
            });

        }

        const isUserAlreadyExists =
            await userModel.findOne({
                $or: [{ name }, { email }]
            });

        if (isUserAlreadyExists) {

            return res.status(400).json({
                message: "Account already exists with this email address or username"
            });

        }

        const hash = await bcrypt.hash(password, 10);

        // Every new account starts as a student.

        const user = await userModel.create({

            name,
            email,
            password: hash,
            role: 'student',
            organizerStatus: 'none'

        });

        const token = jwt.sign(

            {
                id: user._id,
                name: user.name,
                role: effectiveRole(user)
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "1d"
            }

        );

        res.cookie("token", token, cookieOptions);

        return res.status(201).json({

            message: "User registered successfully",

            user: publicUser(user)

        });

    } catch (err) {

        console.error("Registration error:", err.message);

        return res.status(500).json({
            message: "Something went wrong while registering the user"
        });

    }

}

// LOGIN USER

async function loginUserController(req, res) {

    try {

        const { email, password } = req.body;

        const user = await userModel.findOne({ email });

        if (!user || !user.password) {

            return res.status(400).json({
                message: "Invalid email or password"
            });

        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {

            return res.status(400).json({
                message: "Invalid email or password"
            });

        }

        const token = jwt.sign(

            {
                id: user._id,
                name: user.name,
                role: effectiveRole(user)
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "1d"
            }

        );

        res.cookie("token", token, cookieOptions);

        return res.status(200).json({

            message: "User logged in successfully",

            user: publicUser(user)

        });

    } catch (err) {

        console.error("Login error:", err.message);

        return res.status(500).json({
            message: "Something went wrong while logging in"
        });

    }

}

// LOGOUT USER

async function logoutUserController(req, res) {

    try {

        const token = req.cookies.token;

        if (token) {

            await tokenBlacklistModel.create({
                token
            });

        }

        res.clearCookie("token", cookieOptions);

        return res.status(200).json({
            message: "User logged out successfully"
        });

    } catch (err) {

        return res.status(500).json({
            message: "Something went wrong while logging out"
        });

    }

}

// GET CURRENT USER

async function getMeController(req, res) {

    try {

        const user = await userModel.findById(req.user.id)
            .select('-password');

        if (!user) {

            return res.status(404).json({
                message: "User not found"
            });

        }

        return res.status(200).json({
            user: publicUser(user)
        });

    } catch (err) {

        return res.status(500).json({
            message: "Something went wrong while fetching user data"
        });

    }

}

// GOOGLE AUTHENTICATION

async function googleAuthController(req, res) {

    try {

        const { credential } = req.body;

        if (!credential) {

            return res.status(400).json({
                message: "Missing Google credential"
            });

        }

        const ticket = await googleClient.verifyIdToken({

            idToken: credential,

            audience: process.env.GOOGLE_CLIENT_ID

        });

        const payload = ticket.getPayload();

        const { sub: googleId, email, name } = payload;

        if (
            !googleId ||
            !email ||
            payload.email_verified !== true
        ) {

            return res.status(401).json({
                message: "Verified Google email required"
            });

        }

        let user = await userModel.findOne({

            $or: [
                { googleId },
                { email }
            ]

        });

        if (user) {

            if (
                user.googleId &&
                user.googleId !== googleId
            ) {

                return res.status(401).json({
                    message: "Google account mismatch"
                });

            }

            if (!user.googleId) {

                if (
                    user.role === 'admin' ||
                    !(
                        email.endsWith('@gmail.com') ||
                        payload.hd
                    )
                ) {

                    return res.status(401).json({
                        message: "Use your existing password to sign in."
                    });

                }

                user.googleId = googleId;

                await user.save();

            }

        } else {

            // Google users also start as students.

            user = await userModel.create({

                name,

                email,

                googleId,

                role: 'student',

                organizerStatus: 'none'

            });

        }

        const token = jwt.sign(

            {
                id: user._id,
                name: user.name,
                role: effectiveRole(user)
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "1d"
            }

        );

        res.cookie("token", token, cookieOptions);

        return res.status(200).json({

            message: "Signed in with Google successfully",

            user: publicUser(user)

        });

    } catch (err) {

        console.error("Google authentication error:", err.message);

        return res.status(401).json({
            message: "Google sign-in failed. Please try again."
        });

    }

}

// SWITCH ROLE

async function switchRoleController(req, res) {

    try {

        const { role } = req.body || {};

        if (!['student', 'organizer'].includes(role)) {

            return res.status(400).json({
                message: "Invalid role"
            });

        }

        const filter = {

            _id: req.user.id,

            role: { $ne: 'admin' }

        };

        if (role === 'organizer') {

            filter.organizerStatus = 'approved';

        }

        const user = await userModel.findOneAndUpdate(

            filter,

            {
                $set: { role }
            },

            {
                new: true
            }

        );

        if (!user) {

            return res.status(403).json({
                message: "Organizer approval is required, or this account cannot switch roles."
            });

        }

        return res.status(200).json({

            message: `Switched to ${role} mode`,

            user: publicUser(user)

        });

    } catch (err) {

        console.error("Switch role error:", err.message);

        return res.status(500).json({
            message: "Unable to switch role"
        });

    }

}

module.exports = {

    registerUserController,

    loginUserController,

    logoutUserController,

    getMeController,

    googleAuthController,

    switchRoleController

};
