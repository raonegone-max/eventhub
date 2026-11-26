
const rsvpModel = require('../models/RSVP.model')
const eventModel = require('../models/event.model')

// Event dates are stored at midnight UTC.
// Keep the existing 24-hour grace period.
const EVENT_EXPIRY_GRACE_PERIOD = 24 * 60 * 60 * 1000

function isEventExpired(eventDate) {
    return new Date(eventDate).getTime() <
        Date.now() - EVENT_EXPIRY_GRACE_PERIOD
}

async function createRSVP(req, res) {
    try {
        const { eventId } = req.body

        const event = await eventModel.findById(eventId)

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            })
        }

        // AUTOMATIC EXPIRY CHECK
        if (isEventExpired(event.date)) {
            return res.status(400).json({
                message: "This event has already taken place. Registration is closed."
            })
        }

        const existingRSVP = await rsvpModel.findOne({
            event: eventId,
            user: req.user.id
        })

        if (existingRSVP && existingRSVP.status === 'going') {
            return res.status(400).json({
                message: "You have already RSVP'd to this event"
            })
        }

        if (event.capacity !== null) {
            const goingCount = await rsvpModel.countDocuments({
                event: eventId,
                status: 'going'
            })

            if (goingCount >= event.capacity) {
                return res.status(400).json({
                    message: "This event is full"
                })
            }
        }

        let rsvp

        if (existingRSVP) {
            existingRSVP.status = 'going'
            rsvp = await existingRSVP.save()

        } else {
            rsvp = await rsvpModel.create({
                event: eventId,
                user: req.user.id
            })
        }

        res.status(201).json({
            message: "RSVP successful",
            rsvp
        })

    } catch (err) {

        if (err.code === 11000) {
            return res.status(400).json({
                message: "You have already RSVP'd to this event"
            })
        }

        console.error(err)

        res.status(500).json({
            message: "Something went wrong while creating the RSVP"
        })
    }
}

async function cancelRSVP(req, res) {
    try {
        const { eventId } = req.params

        const rsvp = await rsvpModel.findOne({
            event: eventId,
            user: req.user.id
        })

        if (!rsvp) {
            return res.status(404).json({
                message: "RSVP not found"
            })
        }

        rsvp.status = 'cancelled'

        await rsvp.save()

        res.status(200).json({
            message: "RSVP cancelled successfully",
            rsvp
        })

    } catch (err) {
        console.error(err)

        res.status(500).json({
            message: "Something went wrong while cancelling the RSVP"
        })
    }
}

async function getMyRSVPs(req, res) {
    try {
        const rsvps = await rsvpModel.find({
            user: req.user.id,
            status: 'going'
        }).populate('event')

        res.status(200).json({
            rsvps
        })

    } catch (err) {
        console.error(err)

        res.status(500).json({
            message: "Something went wrong while fetching your RSVPs"
        })
    }
}

async function getEventAttendees(req, res) {
    try {
        const { eventId } = req.params

        const event = await eventModel.findById(eventId)

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            })
        }

        if (event.organizer.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not allowed to view attendees for this event"
            })
        }

        const rsvps = await rsvpModel.find({
            event: eventId,
            status: 'going'
        }).populate('user', 'name email')

        res.status(200).json({
            attendees: rsvps
        })

    } catch (err) {
        console.error(err)

        res.status(500).json({
            message: "Something went wrong while fetching attendees"
        })
    }
}

async function checkInRSVP(req, res) {
    try {
        const { rsvpId } = req.params

        const rsvp = await rsvpModel.findById(rsvpId)
            .populate('event')
            .populate('user', 'name email')

        if (!rsvp) {
            return res.status(404).json({
                message: "This pass doesn't match any RSVP. It may be invalid or fake."
            })
        }

        if (!rsvp.event) {
            return res.status(404).json({
                message: "The event for this pass no longer exists."
            })
        }

        if (rsvp.event.organizer.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only check attendees into events you organize."
            })
        }

        // AUTOMATIC EXPIRY CHECK
        if (isEventExpired(rsvp.event.date)) {
            return res.status(400).json({
                message: "This event has already ended. Check-in is closed."
            })
        }

        if (rsvp.status !== 'going') {
            return res.status(400).json({
                message: `${rsvp.user.name}'s RSVP was cancelled — not valid for entry.`
            })
        }

        if (rsvp.checkedIn) {
            return res.status(400).json({
                message: `${rsvp.user.name} was already checked in at ${new Date(rsvp.checkedInAt).toLocaleTimeString()}.`
            })
        }

        rsvp.checkedIn = true
        rsvp.checkedInAt = new Date()

        await rsvp.save()

        res.status(200).json({
            message: `${rsvp.user.name} checked in successfully!`,

            attendee: {
                name: rsvp.user.name,
                email: rsvp.user.email,
                event: rsvp.event.title,
                checkedInAt: rsvp.checkedInAt
            }
        })

    } catch (err) {
        console.error(err)

        res.status(400).json({
            message: "This QR code isn't a valid pass."
        })
    }
}

module.exports = {
    createRSVP,
    cancelRSVP,
    getMyRSVPs,
    getEventAttendees,
    checkInRSVP
}
