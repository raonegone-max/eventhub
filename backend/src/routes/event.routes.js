
const express = require("express");
const router = express.Router();

const { authUser } = require("../middlewares/auth.middleware");
const { isOrganizer } = require("../middlewares/role.middleware");

const {
    uploadEventBanner
} = require("../middlewares/uploadBanner.middleware");

const {
    validateCreateEvent,
    validateUpdateEvent,
    validateObjectId
} = require("../middlewares/validate.middleware");

const {
    createEvent,
    getEvents,
    getEventById,
    getMyEvents,
    getOrganizerDashboard,
    updateEvent,
    deleteEvent
} = require("../controllers/event.controller");

// Organizer routes
router.get("/mine", authUser, isOrganizer, getMyEvents);

router.get(
    "/dashboard",
    authUser,
    isOrganizer,
    getOrganizerDashboard
);

// Public routes
router.get("/", getEvents);

router.get(
    "/:id",
    validateObjectId('id'),
    getEventById
);

// Create event with optional banner
router.post(
    "/",
    authUser,
    isOrganizer,
    uploadEventBanner,
    validateCreateEvent,
    createEvent
);

// Update event and optional banner
router.put(
    "/:id",
    authUser,
    isOrganizer,
    validateObjectId('id'),
    uploadEventBanner,
    validateUpdateEvent,
    updateEvent
);

// Delete event
router.delete(
    "/:id",
    authUser,
    isOrganizer,
    validateObjectId('id'),
    deleteEvent
);

module.exports = router;
