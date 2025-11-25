const express = require('express');
const router = express.Router();
const auth = require('../../Middleware/AdminAuth');

// Import controller functions
const {
    getAllNotices,
    getNoticeById,
    createNotice,
    updateNotice,
    deleteNotice,
    toggleNoticeStatus
} = require('../../Controller/Admin/NoticeController');

// All notice routes require admin authentication
router.use(auth.requireAuth);

// Get all notices
router.get('/', getAllNotices);

// Get notice by ID
router.get('/:id', getNoticeById);

// Create new notice
router.post('/', createNotice);

// Update notice
router.patch('/:id', updateNotice);

// Delete notice
router.delete('/:id', deleteNotice);

// Toggle notice active status
router.patch('/:id/toggle', toggleNoticeStatus);

module.exports = router;