
function effectiveRole(user) {

    if (user.role === 'admin') {
        return 'admin';
    }

    if (
        user.role === 'organizer' &&
        user.organizerStatus === 'approved'
    ) {
        return 'organizer';
    }

    return 'student';
}

function publicUser(user) {

    return {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: effectiveRole(user),
        organizerStatus: user.organizerStatus || 'none',
        organizerApplication: user.organizerApplication
    };

}

module.exports = {
    effectiveRole,
    publicUser
};
