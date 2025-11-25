const express = require('express');
const router = express.Router();
const auth = require('../../Middleware/AdminAuth');

// Import controller functions
const {
    getAllAttendance,
    getAttendanceByStudent,
    getAttendanceByClass,
    getAttendanceByDate,
    markAttendance,
    updateAttendance,
    deleteAttendance
} = require('../../Controller/Admin/AttendanceController');

// All attendance routes require admin authentication
router.use(auth.requireAuth);

// Get all attendance records
router.get('/', getAllAttendance);

// Get attendance by student ID
router.get('/student/:studentId', getAttendanceByStudent);

// Get attendance by class ID
router.get('/class/:classId', getAttendanceByClass);

// Get attendance by date
router.get('/date/:date', getAttendanceByDate);

// Mark attendance (create new record)
router.post('/', markAttendance);

// Update attendance record
router.patch('/:id', updateAttendance);

// Delete attendance record
router.delete('/:id', deleteAttendance);

module.exports = router;