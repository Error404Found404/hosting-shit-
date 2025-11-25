const express = require('express');
const router = express.Router();
const auth = require('../../Middleware/AdminAuth');
const validation = require('../../Middleware/validation');
const Student = require('../../Models/Student');

// Import Controller with correct function names
const {
    addStudent,
    deleteStudent,
    getAllStudents,
    getStudentById,
    updateStudent
} = require('../../Controller/Admin/StudentController');

// Import validation middleware
const { validateStudentData } = require('../../Middleware/validation');

// Routes

// Get all students
router.get("/", auth.requireAuth, getAllStudents);

// Get single student by ID
router.get("/:id", auth.requireAuth, getStudentById);

// Add new student with enhanced validation
router.post("/", auth.requireAuth, validateStudentData, addStudent);

// Update student
router.patch("/:id", auth.requireAuth, updateStudent);

// Delete student
router.delete("/:id", auth.requireAuth, deleteStudent);

// Additional admin-only routes for student management
router.post("/:id/deactivate", auth.requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const student = await Student.findByIdAndUpdate(id, { status: 'inactive' }, { new: true });
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.status(200).json({ message: "Student deactivated successfully", student });
    } catch (err) {
        console.error("Error deactivating student:", err);
        res.status(500).json({ message: "Server error while deactivating student" });
    }
});

module.exports = router;


