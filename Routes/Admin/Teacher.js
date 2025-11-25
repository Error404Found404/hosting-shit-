const express = require('express');
const router = express.Router();
const auth = require('../../Middleware/AdminAuth');

// Import controller functions
const {
    getAllTeachers,
    getTeacherById,
    createTeacher,
    updateTeacher,
    deleteTeacher,
    addSubjectsToTeacher,
    removeSubjectsFromTeacher,
    updateTeacherSubjects,
    getTeachersBySubject
} = require('../../Controller/Admin/TeacherController');

// Import validation middleware
const { validateTeacherData } = require('../../Middleware/validation');

//  Get all teachers
router.get("/", auth.requireAuth, getAllTeachers);

//  Get single teacher by teacherID
router.get("/:id", auth.requireAuth, getTeacherById);

//  Get teachers by subject
router.get("/subject/:subject", auth.requireAuth, getTeachersBySubject);

//  Create a new teacher with enhanced validation
router.post("/", auth.requireAuth, validateTeacherData, createTeacher);

//  Update a teacher by teacherID
router.patch("/:id", auth.requireAuth, updateTeacher);

//  Add subjects to teacher
router.post("/:id/subjects", auth.requireAuth, addSubjectsToTeacher);

//  Remove subjects from teacher
router.delete("/:id/subjects", auth.requireAuth, removeSubjectsFromTeacher);

//  Update all teacher subjects (replace)
router.put("/:id/subjects", auth.requireAuth, updateTeacherSubjects);

//  Delete a teacher by teacherID
router.delete("/:id", auth.requireAuth, deleteTeacher);

module.exports = router;
