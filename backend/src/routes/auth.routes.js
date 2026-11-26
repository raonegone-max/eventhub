
const { Router } = require('express');

const authController = require('../controllers/auth.controller');

const approvalController = require('../controllers/organizerApproval.controller');

const { authUser } = require('../middlewares/auth.middleware');

const { isAdmin } = require('../middlewares/role.middleware');

const {
    validateRegister,
    validateLogin,
    validateObjectId
} = require('../middlewares/validate.middleware');

const authRouter = Router();

function requireJson(req, res, next) {
    if (!req.is('application/json')) {
        return res.status(415).json({
            message: 'JSON body required'
        });
    }

    next();
}

// Register
authRouter.post(
    '/register',
    validateRegister,
    authController.registerUserController
);

// Login
authRouter.post(
    '/login',
    validateLogin,
    authController.loginUserController
);

// Google authentication
authRouter.post(
    '/google',
    authController.googleAuthController
);

// Switch role
authRouter.patch(
    '/role',
    authUser,
    authController.switchRoleController
);

// Logout
authRouter.post(
    '/logout',
    authController.logoutUserController
);

// Current user
authRouter.get(
    '/me',
    authUser,
    authController.getMeController
);

// Submit organizer application
authRouter.post(
    '/organizer-application',
    authUser,
    requireJson,
    approvalController.apply
);

// Admin: View organizer applications
authRouter.get(
    '/admin/organizer-applications',
    authUser,
    isAdmin,
    approvalController.list
);

// Admin: Approve or reject application
authRouter.patch(
    '/admin/organizer-applications/:id',
    authUser,
    isAdmin,
    requireJson,
    validateObjectId('id'),
    approvalController.review
);

module.exports = authRouter;
