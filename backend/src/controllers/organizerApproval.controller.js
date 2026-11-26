
const User = require('../models/user.model');

const { publicUser } = require('../utils/access');

// Submit organizer application
async function apply(req, res) {
    try {
        const { organization, reason } = req.body || {};

        if (
            typeof organization !== 'string' ||
            organization.trim().length < 2 ||
            organization.trim().length > 120 ||
            typeof reason !== 'string' ||
            reason.trim().length < 20 ||
            reason.trim().length > 1000
        ) {
            return res.status(400).json({
                message: 'Enter a valid organization and reason of 20–1000 characters.'
            });
        }

        const user = await User.findOneAndUpdate(
            {
                _id: req.user.id,
                role: { $ne: 'admin' },
                organizerStatus: {
                    $nin: ['pending', 'approved']
                }
            },
            {
                $set: {
                    role: 'student',
                    organizerStatus: 'pending',

                    organizerApplication: {
                        organization: organization.trim(),
                        reason: reason.trim(),
                        submittedAt: new Date()
                    }
                }
            },
            {
                new: true
            }
        );

        if (!user) {
            return res.status(409).json({
                message: 'Application already pending or approved, or account is not eligible.'
            });
        }

        return res.status(201).json({
            message: 'Organizer application submitted successfully',
            user: publicUser(user)
        });

    } catch (error) {
        console.error('Application error:', error);

        return res.status(500).json({
            message: 'Unable to submit application'
        });
    }
}

// Get organizer applications
async function list(req, res) {
    try {
        const page = Math.max(
            1,
            Math.min(
                10000,
                parseInt(req.query.page, 10) || 1
            )
        );

        const limit = 50;

        const filter = {
            organizerStatus: {
                $in: ['pending', 'approved', 'rejected']
            },
            role: {
                $ne: 'admin'
            }
        };

        const [users, total] = await Promise.all([
            User.find(filter)
                .select(
                    'name email role organizerStatus organizerApplication'
                )
                .sort({
                    'organizerApplication.submittedAt': -1,
                    _id: -1
                })
                .skip((page - 1) * limit)
                .limit(limit),

            User.countDocuments(filter)
        ]);

        return res.status(200).json({
            applications: users.map(publicUser),
            page,
            totalPages: Math.max(
                1,
                Math.ceil(total / limit)
            )
        });

    } catch (error) {
        console.error('Application list error:', error);

        return res.status(500).json({
            message: 'Unable to fetch applications'
        });
    }
}

// Approve or reject organizer application
async function review(req, res) {
    try {
        const { decision, note = '' } = req.body || {};

        if (
            !['approved', 'rejected'].includes(decision) ||
            typeof note !== 'string' ||
            note.length > 500 ||
            (decision === 'rejected' && !note.trim())
        ) {
            return res.status(400).json({
                message: 'Invalid decision. Rejection requires a reason.'
            });
        }

        const user = await User.findOneAndUpdate(
            {
                _id: req.params.id,
                organizerStatus: 'pending',
                role: { $ne: 'admin' }
            },
            {
                $set: {
                    organizerStatus: decision,
                    role: 'student',

                    'organizerApplication.reviewedAt':
                        new Date(),

                    'organizerApplication.reviewedBy':
                        req.user.id,

                    'organizerApplication.reviewNote':
                        note.trim()
                }
            },
            {
                new: true
            }
        );

        if (!user) {
            return res.status(409).json({
                message: 'Application not found or already reviewed'
            });
        }

        return res.status(200).json({
            message: `Application ${decision} successfully`,
            user: publicUser(user)
        });

    } catch (error) {
        console.error('Application review error:', error);

        return res.status(500).json({
            message: 'Unable to review application'
        });
    }
}

module.exports = {
    apply,
    list,
    review
};
