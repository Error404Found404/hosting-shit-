const express = require('express');
const router = express.Router();
const auth = require('../../Middleware/AdminAuth');
const validate = require('../../Middleware/validation');

// Import Controller
const { login, logout, verify } = require('../../Controller/Admin/AdminAuthController');

// 🔥 Admin Login Route
router.post('/login', validate.validateAdminLogin, auth.requireGuest, login);

// 🔥 Admin Logout Route
router.post('/logout', auth.requireAuth, logout);

// 🔥 Admin Token Verification Route
router.get('/verify', auth.requireAuth, verify);

module.exports = router;
