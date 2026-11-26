
const eventModel = require('../models/event.model');
const rsvpModel = require('../models/RSVP.model');

const {
    uploadImage,
    deleteImage
} = require('../config/cloudinary');

// Events remain visible for 24 hours after their selected date.
const EVENT_EXPIRY_GRACE_PERIOD = 24 * 60 * 60 * 1000;

function getEventExpiryCutoff() {
    return new Date(Date.now() - EVENT_EXPIRY_GRACE_PERIOD);
}

function normalizeCapacity(capacity) {
    if (capacity === undefined || capacity === null || capacity === '') {
        return null;
    }

    const parsed = Number(capacity);

    if (!Number.isInteger(parsed) || parsed <= 0) {
        throw new Error('Capacity must be a positive whole number');
    }

    return parsed;
}

// CREATE EVENT
async function createEvent(req, res) {
    let uploadedBanner;

    try {
        const {
            title,
            description,
            date,
            location,
            capacity
        } = req.body;

        if (!title || !description || !date || !location) {
            return res.status(400).json({
                message: 'Title, description, date and location are required'
            });
        }

        const eventDate = new Date(date);

        if (isNaN(eventDate.getTime())) {
            return res.status(400).json({
                message: 'Invalid event date'
            });
        }

        let parsedCapacity;

        try {
            parsedCapacity = normalizeCapacity(capacity);
        } catch (error) {
            return res.status(400).json({
                message: error.message
            });
        }

        // Upload banner only when provided.
        if (req.file) {
            uploadedBanner = await uploadImage(req.file.buffer);

            if (!uploadedBanner || !uploadedBanner.secure_url) {
                throw new Error('Cloudinary banner upload failed');
            }
        }

        const event = await eventModel.create({
            title: title.trim(),
            description,
            date: eventDate,
            location: location.trim(),
            capacity: parsedCapacity,

            banner: uploadedBanner ? {
                url: uploadedBanner.secure_url,
                publicId: uploadedBanner.public_id
            } : undefined,

            organizer: req.user.id
        });

        return res.status(201).json({
            message: 'Event created successfully',
            event
        });

    } catch (err) {
        if (uploadedBanner?.public_id) {
            await deleteImage(uploadedBanner.public_id)
                .catch(console.error);
        }

        console.error('Create event error:', err);

        return res.status(500).json({
            message: 'Something went wrong while creating the event',
            error: process.env.NODE_ENV === 'development'
                ? err.message
                : undefined
        });
    }
}

// Escape search strings before using regular expressions.
function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET ALL EVENTS
async function getEvents(req, res) {
    try {
        const page = Math.max(
            parseInt(req.query.page) || 1,
            1
        );

        const limit = Math.min(
            Math.max(parseInt(req.query.limit) || 50, 1),
            100
        );

        const filter = {
            date: {
                $gte: getEventExpiryCutoff()
            }
        };

        if (
            typeof req.query.search === 'string' &&
            req.query.search.trim()
        ) {
            const rx = new RegExp(
                escapeRegex(req.query.search.trim().slice(0, 100)),
                'i'
            );

            filter.$or = [
                { title: rx },
                { description: rx },
                { location: rx }
            ];
        }

        if (
            typeof req.query.location === 'string' &&
            req.query.location.trim()
        ) {
            filter.location = new RegExp(
                escapeRegex(req.query.location.trim().slice(0, 100)),
                'i'
            );
        }

        if (req.query.upcoming === 'true') {
            const now = new Date();

            if (now > filter.date.$gte) {
                filter.date.$gte = now;
            }
        }

        if (req.query.from) {
            const from = new Date(req.query.from);

            if (isNaN(from.getTime())) {
                return res.status(400).json({
                    message: "Invalid 'from' date"
                });
            }

            if (from > filter.date.$gte) {
                filter.date.$gte = from;
            }
        }

        if (req.query.to) {
            const to = new Date(req.query.to);

            if (isNaN(to.getTime())) {
                return res.status(400).json({
                    message: "Invalid 'to' date"
                });
            }

            filter.date.$lte = to;
        }

        const sortOptions = {
            'date': { date: 1, _id: 1 },
            '-date': { date: -1, _id: -1 },
            'newest': { createdAt: -1, _id: -1 }
        };

        const sort =
            sortOptions[req.query.sort] || sortOptions.date;

        const [events, total] = await Promise.all([
            eventModel.find(filter)
                .populate('organizer', 'name email')
                .sort(sort)
                .skip((page - 1) * limit)
                .limit(limit),

            eventModel.countDocuments(filter)
        ]);

        const totalPages = Math.max(
            Math.ceil(total / limit),
            1
        );

        return res.status(200).json({
            events,

            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        });

    } catch (err) {
        console.error('Get events error:', err);

        return res.status(500).json({
            message: 'Something went wrong while fetching events'
        });
    }
}

// GET SINGLE EVENT
async function getEventById(req, res) {
    try {
        const event = await eventModel.findById(req.params.id)
            .populate('organizer', 'name email');

        if (!event) {
            return res.status(404).json({
                message: 'Event not found'
            });
        }

        return res.status(200).json({
            event
        });

    } catch (err) {
        console.error('Get event error:', err);

        return res.status(500).json({
            message: 'Something went wrong while fetching the event'
        });
    }
}

// UPDATE EVENT
async function updateEvent(req, res) {
    let uploadedBanner;

    try {
        const event = await eventModel.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                message: 'Event not found'
            });
        }

        if (event.organizer.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'You are not allowed to update this event'
            });
        }

        const {
            title,
            description,
            date,
            location,
            capacity,
            removeBanner
        } = req.body;

        if (title !== undefined) {
            if (!title.trim()) {
                return res.status(400).json({
                    message: 'Title cannot be empty'
                });
            }

            event.title = title.trim();
        }

        if (description !== undefined) {
            event.description = description;
        }

        if (date !== undefined) {
            const newDate = new Date(date);

            if (isNaN(newDate.getTime())) {
                return res.status(400).json({
                    message: 'Invalid event date'
                });
            }

            const changed =
                newDate.toISOString().slice(0, 10) !==
                event.date.toISOString().slice(0, 10);

            if (
                changed &&
                newDate.getTime() < Date.now() - EVENT_EXPIRY_GRACE_PERIOD
            ) {
                return res.status(400).json({
                    message: "Event date can't be in the past"
                });
            }

            event.date = newDate;
        }

        if (location !== undefined) {
            event.location = location;
        }

        if (capacity !== undefined) {
            let parsedCapacity;

            try {
                parsedCapacity = normalizeCapacity(capacity);
            } catch (error) {
                return res.status(400).json({
                    message: error.message
                });
            }

            if (parsedCapacity !== null) {
                const goingCount = await rsvpModel.countDocuments({
                    event: event._id,
                    status: 'going'
                });

                if (parsedCapacity < goingCount) {
                    return res.status(400).json({
                        message: `Capacity can't be lower than the ${goingCount} people already going`
                    });
                }
            }

            event.capacity = parsedCapacity;
        }

        const previousPublicId = event.banner?.publicId;

        // Replace existing banner.
        if (req.file) {
            uploadedBanner = await uploadImage(req.file.buffer);

            if (!uploadedBanner || !uploadedBanner.secure_url) {
                throw new Error('Cloudinary banner upload failed');
            }

            event.banner = {
                url: uploadedBanner.secure_url,
                publicId: uploadedBanner.public_id
            };
        }

        // Remove existing banner.
        else if (
            removeBanner === 'true' ||
            removeBanner === true
        ) {
            event.banner = {
                url: null,
                publicId: null
            };
        }

        await event.save();

        // Delete previous image only after successful database save.
        if (
            previousPublicId &&
            (
                req.file ||
                removeBanner === 'true' ||
                removeBanner === true
            )
        ) {
            await deleteImage(previousPublicId).catch(err => {
                console.error('Old banner cleanup failed:', err);
            });
        }

        return res.status(200).json({
            message: 'Event updated successfully',
            event
        });

    } catch (err) {
        if (uploadedBanner?.public_id) {
            await deleteImage(uploadedBanner.public_id)
                .catch(console.error);
        }

        console.error('Update event error:', err);

        return res.status(500).json({
            message: 'Something went wrong while updating the event',
            error: process.env.NODE_ENV === 'development'
                ? err.message
                : undefined
        });
    }
}

// DELETE EVENT
async function deleteEvent(req, res) {
    try {
        const event = await eventModel.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                message: 'Event not found'
            });
        }

        if (event.organizer.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'You are not allowed to delete this event'
            });
        }

        await rsvpModel.deleteMany({
            event: event._id
        });

        await event.deleteOne();

        if (event.banner?.publicId) {
            await deleteImage(event.banner.publicId)
                .catch(err => {
                    console.error('Banner cleanup failed:', err);
                });
        }

        return res.status(200).json({
            message: 'Event deleted successfully'
        });

    } catch (err) {
        console.error('Delete event error:', err);

        return res.status(500).json({
            message: 'Something went wrong while deleting the event'
        });
    }
}

// GET ORGANIZER'S EVENTS
async function getMyEvents(req, res) {
    try {
        const events = await eventModel.find({
            organizer: req.user.id
        }).sort({ date: 1 });

        return res.status(200).json({
            events
        });

    } catch (err) {
        console.error('Get my events error:', err);

        return res.status(500).json({
            message: 'Something went wrong while fetching your events'
        });
    }
}

// ORGANIZER DASHBOARD
async function getOrganizerDashboard(req, res) {
    try {
        const events = await eventModel.find({
            organizer: req.user.id
        }).sort({ date: 1 }).lean();

        const eventIds = events.map(event => event._id);

        const stats = eventIds.length
            ? await rsvpModel.aggregate([
                {
                    $match: {
                        event: { $in: eventIds },
                        status: 'going'
                    }
                },
                {
                    $group: {
                        _id: '$event',
                        attendees: { $sum: 1 },
                        checkedIn: {
                            $sum: {
                                $cond: ['$checkedIn', 1, 0]
                            }
                        }
                    }
                }
            ])
            : [];

        const statsByEvent = new Map(
            stats.map(item => [
                item._id.toString(),
                item
            ])
        );

        const now = new Date();

        const dashboardEvents = events.map(event => {
            const stat =
                statsByEvent.get(event._id.toString()) ||
                { attendees: 0, checkedIn: 0 };

            return {
                ...event,
                attendeeCount: stat.attendees,
                checkedInCount: stat.checkedIn,
                remainingSpots: event.capacity == null
                    ? null
                    : Math.max(
                        event.capacity - stat.attendees,
                        0
                    )
            };
        });

        return res.status(200).json({
            events: dashboardEvents,

            summary: {
                totalEvents: events.length,

                upcomingEvents: events.filter(event =>
                    new Date(event.date) >= new Date(
                        now.getFullYear(),
                        now.getMonth(),
                        now.getDate()
                    )
                ).length,

                totalAttendees: dashboardEvents.reduce(
                    (sum, event) => sum + event.attendeeCount,
                    0
                ),

                totalCheckedIn: dashboardEvents.reduce(
                    (sum, event) => sum + event.checkedInCount,
                    0
                )
            }
        });

    } catch (err) {
        console.error('Organizer dashboard error:', err);

        return res.status(500).json({
            message: 'Something went wrong while loading the organizer dashboard'
        });
    }
}

module.exports = {
    createEvent,
    getEvents,
    getEventById,
    getMyEvents,
    getOrganizerDashboard,
    updateEvent,
    deleteEvent
};
