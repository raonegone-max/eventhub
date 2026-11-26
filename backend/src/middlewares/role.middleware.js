
function isOrganizer(req, res, next) {

    if (req.user.role !== 'organizer') {

        return res.status(403).json({
            message: "Only approved organizers can perform this action"
        });

    }

    next();

}

function isAdmin(req, res, next) {

    if (req.user.role !== 'admin') {

        return res.status(403).json({
            message: "Admin access required"
        });

    }

    next();

}

module.exports = {
    isOrganizer,
    isAdmin
};
