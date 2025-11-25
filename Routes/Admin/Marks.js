const express = require('express');
const router = express.Router();
const auth = require('../../Middleware/AdminAuth');

// Import controller functions
const {
    getAllMarks,
    getMarksByStudent,
    getMarksByClass,
    createMark,
    updateMark,
    deleteMark
} = require('../../Controller/Admin/MarksController');

// All marks routes require admin authentication
router.use(auth.requireAuth);

// Get all marks
router.get('/', getAllMarks);

// Get marks by student ID
router.get('/student/:studentId', getMarksByStudent);

// Get marks by class ID
router.get('/class/:classId', getMarksByClass);

// Create new mark
router.post('/', createMark);

// Update mark
router.patch('/:id', updateMark);

// Delete mark
router.delete('/:id', deleteMark);

module.exports = router;