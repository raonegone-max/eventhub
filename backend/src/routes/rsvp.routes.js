
const express = require("express");

const router = express.Router();

const { authUser } =
    require("../middlewares/auth.middleware");

const { isOrganizer } =
    require("../middlewares/role.middleware");

const {
    validateObjectId,
    validateRSVPBody
} = require("../middlewares/validate.middleware");

const {
    createRSVP,
    cancelRSVP,
    getMyRSVPs,
    getEventAttendees,
    checkInRSVP
} = require("../controllers/rsvp.controller");

// CREATE RSVP

router.post(
    "/",
    authUser,
    validateRSVPBody,
    createRSVP
);

// CANCEL RSVP

router.delete(
    "/:eventId",
    authUser,
    validateObjectId('eventId'),
    cancelRSVP
);

// GET MY RSVPS

router.get(
    "/my",
    authUser,
    getMyRSVPs
);

// VIEW EVENT ATTENDEES

router.get(
    "/attendees/:eventId",
    authUser,
    isOrganizer,
    validateObjectId('eventId'),
    getEventAttendees
);

// QR CHECK-IN

router.post(
    "/checkin/:rsvpId",
    authUser,
    isOrganizer,
    checkInRSVP
);

module.exports = router;
