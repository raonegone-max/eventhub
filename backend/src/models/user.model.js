
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: function () {
            return !this.googleId;
        }
    },

    googleId: {
        type: String,
        unique: true,
        sparse: true
    },

    role: {
        type: String,
        enum: ['student', 'organizer', 'admin'],
        default: 'student'
    },

    organizerStatus: {
        type: String,
        enum: ['none', 'pending', 'approved', 'rejected'],
        default: 'none'
    },

    organizerApplication: {

        organization: String,

        reason: String,

        submittedAt: Date,

        reviewedAt: Date,

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },

        reviewNote: String

    }

}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);
