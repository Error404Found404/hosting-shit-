
const Teacher = require('../../Models/Teacher');
const Class = require('../../Models/Class');
const { createAuditLog } = require('./AuditController');
const bcrypt = require('bcrypt');

// 📝 Add a new teacher - Enhanced with comprehensive validation
const createTeacher = async (req, res) => {
    let newTeacher = null;

    try {
        // 🔒 DEFINITIVE PASSWORD FIELD HANDLING WITH FALLBACK
        console.log("🔍 CONTROLLER ENTRY - REQUEST BODY ANALYSIS:");
        console.log("- Request body type:", typeof req.body);
        console.log("- Request body keys:", Object.keys(req.body || {}));
        console.log("- Full request body:", JSON.stringify(req.body, null, 2));

        // Enhanced destructuring with fallback handling
        const {
            teacherID = '',
            name = '',
            email = '',
            phone = '',
            subjects = [],
            department = '',
            password = '',
            address = '',
            status = 'active'
        } = req.body || {};

        // Additional fallback: Direct access to password from req.body
        const finalPassword = password || req.body?.password || '';
        
        console.log("🔑 PASSWORD EXTRACTION RESULTS:");
        console.log("- Destructured password:", password ? 'PRESENT' : 'MISSING');
        console.log("- Direct body password:", req.body?.password ? 'PRESENT' : 'MISSING');
        console.log("- Final password:", finalPassword ? 'PRESENT' : 'MISSING');
        console.log("- Password length:", finalPassword?.length || 0);
        
        // Use the extracted password
        const extractedPassword = finalPassword;

        // Enhanced request validation
        if (!req.body || Object.keys(req.body).length === 0) {
            console.error("❌ EMPTY REQUEST BODY DETECTED");
            return res.status(400).json({
                message: "Request body is empty",
                errorCode: "EMPTY_REQUEST_BODY"
            });
        }
        
        // CRITICAL: Check for password with enhanced debugging
        if (!extractedPassword || extractedPassword.trim() === '') {
            console.error("❌ PASSWORD FIELD MISSING OR EMPTY");
            console.log("📦 All extraction attempts:");
            console.log("  - Destructured:", password);
            console.log("  - Direct body:", req.body?.password);
            console.log("  - Final result:", extractedPassword);
            console.log("📦 Full request body:", JSON.stringify(req.body, null, 2));
            return res.status(400).json({
                message: "Password field is required and cannot be empty",
                field: "password",
                errorCode: "MISSING_PASSWORD_FIELD",
                receivedFields: Object.keys(req.body),
                extractionAttempts: {
                    destructured: password,
                    directBody: req.body?.password,
                    finalResult: extractedPassword
                },
                bodySize: JSON.stringify(req.body).length
            });
        }

        console.log("✅ PASSWORD EXTRACTED SUCCESSFULLY:", {
            hasPassword: !!extractedPassword,
            length: extractedPassword.length,
            type: typeof extractedPassword
        });

        // Parse name into firstName and lastName
        const nameParts = name.trim().split(' ');
        const firstName = nameParts[0];
        const lastName = nameParts.slice(1).join(' ') || '';

        console.log("📥 Add Teacher Request Body:", {
            teacherID,
            name,
            firstName,
            lastName,
            email,
            phone,
            department,
            subjectCount: Array.isArray(subjects) ? subjects.length : (subjects ? 1 : 0)
        });

        // Enhanced field validation with detailed error messages
        const requiredFields = {
            teacherID: "Teacher ID",
            firstName: "First name",
            email: "Email",
            department: "Department"
        };

        const missingFields = [];
        for (const [field, label] of Object.entries(requiredFields)) {
            if (!req.body[field] || req.body[field].toString().trim() === '') {
                missingFields.push(label);
            }
        }

        if (missingFields.length > 0) {
            return res.status(400).json({
                message: "Missing required fields",
                missingFields: missingFields,
                errorCode: "MISSING_REQUIRED_FIELDS"
            });
        }

        // Subject validation
        if (!subjects || (Array.isArray(subjects) && subjects.length === 0)) {
            return res.status(400).json({
                message: "At least one subject is required",
                field: "subjects",
                errorCode: "MISSING_SUBJECTS"
            });
        }

        // 🌟 Check for duplicate teacherID or email with detailed logging
        const existingTeacher = await Teacher.findOne({
            $or: [{ teacherID: teacherID.trim() }, { email: email.trim().toLowerCase() }]
        });

        if (existingTeacher) {
            if (existingTeacher.teacherID === teacherID.trim()) {
                return res.status(409).json({
                    message: "Teacher ID already exists",
                    field: "teacherID",
                    value: teacherID,
                    errorCode: "DUPLICATE_TEACHER_ID"
                });
            }
            if (existingTeacher.email.toLowerCase() === email.trim().toLowerCase()) {
                return res.status(409).json({
                    message: "Email already exists",
                    field: "email",
                    value: email,
                    errorCode: "DUPLICATE_EMAIL"
                });
            }
        }

        // 🔒 Hash password with enhanced security
        if (!password || password.trim() === '') {
            return res.status(400).json({
                message: "Password is required",
                field: "password",
                errorCode: "MISSING_PASSWORD"
            });
        }
        
        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters long",
                field: "password",
                errorCode: "INVALID_PASSWORD_LENGTH"
            });
        }

        const passwordToHash = password.trim();
        const hashedPassword = await bcrypt.hash(passwordToHash, 12);

        // 📦 Create new teacher with comprehensive data
        const subjectsArray = Array.isArray(subjects) ? subjects : [subjects];
        newTeacher = new Teacher({
            teacherID: teacherID.trim(),
            firstName: firstName.trim(),
            lastName: lastName ? lastName.trim() : '',
            name: `${firstName} ${lastName}`.trim(),
            address: address ? address.trim() : `${department} Department`,
            email: email.trim().toLowerCase(),
            phone: phone ? phone.trim() : '',
            department: department.trim(),
            subjects: subjectsArray.map(s => s.trim()),
            password: hashedPassword,
            hireDate: new Date(),
            status: status
        });

        // Validate the teacher object before saving
        const validationError = newTeacher.validateSync();
        if (validationError) {
            return res.status(400).json({
                message: "Data validation failed",
                errors: Object.values(validationError.errors).map(err => err.message),
                errorCode: "VALIDATION_ERROR"
            });
        }

        await newTeacher.save();

        console.log("✅ Teacher created successfully:", {
            teacherID: newTeacher.teacherID,
            name: `${newTeacher.firstName} ${newTeacher.lastName || ''}`.trim(),
            department: newTeacher.department,
            subjectsCount: newTeacher.subjects.length
        });

        res.status(201).json({
            message: "Teacher added successfully",
            teacher: {
                _id: newTeacher._id,
                teacherID: newTeacher.teacherID,
                name: `${newTeacher.firstName} ${newTeacher.lastName || ''}`.trim(),
                email: newTeacher.email,
                department: newTeacher.department,
                subjects: newTeacher.subjects,
                phone: newTeacher.phone,
                status: newTeacher.status
            },
            success: true
        });

    } catch (err) {
        console.error("❌ Error adding teacher:", {
            error: err.message,
            stack: err.stack,
            teacherID: req.body.teacherID
        });

        // Handle MongoDB duplicate key errors
        if (err.code === 11000) {
            const field = Object.keys(err.keyPattern)[0];
            const value = err.keyValue[field];
            return res.status(409).json({
                message: `${field === 'teacherID' ? 'Teacher ID' : 'Email'} already exists`,
                field: field,
                value: value,
                errorCode: "DUPLICATE_FIELD"
            });
        }

        // Handle Mongoose validation errors
        if (err.name === 'ValidationError') {
            const errors = Object.values(err.errors).map(error => error.message);
            return res.status(400).json({
                message: "Data validation failed",
                errors: errors,
                errorCode: "VALIDATION_ERROR"
            });
        }

        // Handle other errors
        res.status(500).json({
            message: "Server error while adding teacher",
            errorCode: "INTERNAL_SERVER_ERROR",
            ...(process.env.NODE_ENV === 'development' && { details: err.message })
        });
    }
};

// 🔍 Get single teacher by ID
const getTeacherById = async (req, res) => {
    const teacherID = req.params.id;
    try {
        const teacher = await Teacher.findOne({ teacherID: teacherID }); // ← FIXED: was teachersID
        if (!teacher) {
            return res.status(404).json({ message: "Teacher not found" });
        }
        res.status(200).json(teacher);
    } catch (err) {
        console.error("Error fetching teacher:", err);
        res.status(500).json({ message: "Server error while fetching teacher" });
    }
};

// 🗑️ Delete a teacher with cascading deletions and audit logging
const deleteTeacher = async (req, res) => {
    const teacherID = req.params.id;
    const adminId = req.admin?.id || req.user?.id || 'system'; // Get admin ID from auth middleware

    try {
        // Find the teacher first to get details for cascading and audit
        const teacher = await Teacher.findOne({ teacherID: teacherID });
        if (!teacher) {
            return res.status(404).json({ message: "Teacher not found" });
        }

        // Start cascading deletions
        const cascadeResults = {
            classesUpdated: 0,
            subjectsRemoved: 0
        };

        // 1. Remove teacher from classes where they are the main teacher
        const classesAsMainTeacher = await Class.updateMany(
            { teacherId: teacher._id },
            { $unset: { teacherId: null } }
        );
        cascadeResults.classesUpdated += classesAsMainTeacher.modifiedCount;

        // 2. Remove teacher from subjects array in classes
        const classesWithSubjects = await Class.updateMany(
            { 'subjects.teacherId': teacher._id },
            { $pull: { subjects: { teacherId: teacher._id } } }
        );
        cascadeResults.subjectsRemoved += classesWithSubjects.modifiedCount;

        // 3. Delete the teacher
        await Teacher.findOneAndDelete({ teacherID: teacherID });

        // 4. Create audit log
        const auditDetails = {
            teacherInfo: {
                teacherID: teacher.teacherID,
                firstName: teacher.firstName,
                lastName: teacher.lastName,
                email: teacher.email,
                subjects: teacher.subjects
            },
            cascadeResults,
            deletedBy: adminId
        };

        await createAuditLog(
            'DELETE',
            'Teacher',
            teacherID,
            adminId,
            `Deleted teacher ${teacher.firstName} ${teacher.lastName || ''} (${teacher.teacherID}) with cascading deletions`,
            auditDetails,
            req
        );

        console.log(`✅ Teacher ${teacherID} deleted successfully with cascading deletions:`, cascadeResults);

        res.status(200).json({
            message: "Teacher deleted successfully with cascading deletions",
            cascadeResults
        });

    } catch (err) {
        console.error("❌ Error deleting teacher:", err);

        // Create audit log for failed deletion attempt
        await createAuditLog(
            'DELETE',
            'Teacher',
            teacherID,
            adminId,
            `Failed to delete teacher ${teacherID}: ${err.message}`,
            { error: err.message },
            req
        );

        res.status(500).json({ message: "Server error while deleting teacher" });
    }
};

// 📝 Update a teacher
const updateTeacher = async (req, res) => {
    const teacherID = req.params.id;
    const updates = req.body;

    try {
        const updatedTeacher = await Teacher.findOneAndUpdate(
            { teacherID: teacherID }, // ← FIXED: was teachersID
            updates,
            { new: true }
        );
        if (!updatedTeacher) {
            return res.status(404).json({ message: "Teacher not found" });
        }
        res.status(200).json({ message: "Teacher updated successfully", teacher: updatedTeacher });
    } catch (err) {
        console.error("Error updating teacher:", err);
        res.status(500).json({ message: "Server error while updating teacher" });
    }
};

// 📦 Get all teachers (this one was correct)
const getAllTeachers = async (req, res) => {
    try {
        const teachers = await Teacher.find({}).sort({ createdAt: -1 });
        res.status(200).json(teachers);
    } catch (err) {
        console.error("Error fetching teachers:", err);
        res.status(500).json({ message: "Server error while fetching teachers" });
    }
};

// 👨‍🏫 TEACHER SUBJECT MANAGEMENT SYSTEM

// Add subjects to teacher
const addSubjectsToTeacher = async (req, res) => {
    try {
        const { id } = req.params;
        const { subjects } = req.body;

        if (!subjects || (Array.isArray(subjects) && subjects.length === 0)) {
            return res.status(400).json({
                message: "At least one subject is required",
                errorCode: "MISSING_SUBJECTS"
            });
        }

        const subjectsArray = Array.isArray(subjects) ? subjects : [subjects];

        // Validate subject names
        if (subjectsArray.some(subject => typeof subject !== 'string' || subject.trim() === '')) {
            return res.status(400).json({
                message: "All subjects must be non-empty strings",
                errorCode: "INVALID_SUBJECT_FORMAT"
            });
        }

        const teacher = await Teacher.findOne({ teacherID: id });
        if (!teacher) {
            return res.status(404).json({
                message: "Teacher not found",
                errorCode: "TEACHER_NOT_FOUND"
            });
        }

        // Add new subjects (avoid duplicates)
        const trimmedSubjects = subjectsArray.map(s => s.trim());
        const uniqueNewSubjects = trimmedSubjects.filter(subject =>
            !teacher.subjects.includes(subject)
        );

        if (uniqueNewSubjects.length === 0) {
            return res.status(400).json({
                message: "All provided subjects are already assigned to this teacher",
                errorCode: "DUPLICATE_SUBJECTS"
            });
        }

        teacher.subjects.push(...uniqueNewSubjects);
        await teacher.save();

        console.log(`✅ Added ${uniqueNewSubjects.length} subjects to teacher ${teacher.teacherID}`);

        res.status(200).json({
            message: "Subjects added successfully",
            teacher: {
                teacherID: teacher.teacherID,
                subjects: teacher.subjects
            },
            addedSubjects: uniqueNewSubjects
        });

    } catch (err) {
        console.error("❌ Error adding subjects to teacher:", err);
        res.status(500).json({
            message: "Server error while adding subjects",
            errorCode: "INTERNAL_SERVER_ERROR"
        });
    }
};

// Remove subjects from teacher
const removeSubjectsFromTeacher = async (req, res) => {
    try {
        const { id } = req.params;
        const { subjects } = req.body;

        if (!subjects || (Array.isArray(subjects) && subjects.length === 0)) {
            return res.status(400).json({
                message: "At least one subject is required",
                errorCode: "MISSING_SUBJECTS"
            });
        }

        const subjectsArray = Array.isArray(subjects) ? subjects : [subjects];

        const teacher = await Teacher.findOne({ teacherID: id });
        if (!teacher) {
            return res.status(404).json({
                message: "Teacher not found",
                errorCode: "TEACHER_NOT_FOUND"
            });
        }

        // Remove subjects
        const trimmedSubjects = subjectsArray.map(s => s.trim());
        const initialCount = teacher.subjects.length;
        teacher.subjects = teacher.subjects.filter(subject =>
            !trimmedSubjects.includes(subject)
        );

        const removedCount = initialCount - teacher.subjects.length;

        if (removedCount === 0) {
            return res.status(400).json({
                message: "None of the provided subjects were found for this teacher",
                errorCode: "SUBJECTS_NOT_FOUND"
            });
        }

        // Ensure teacher has at least one subject
        if (teacher.subjects.length === 0) {
            return res.status(400).json({
                message: "Teacher must have at least one subject",
                errorCode: "MINIMUM_SUBJECTS_REQUIRED"
            });
        }

        await teacher.save();

        console.log(`✅ Removed ${removedCount} subjects from teacher ${teacher.teacherID}`);

        res.status(200).json({
            message: "Subjects removed successfully",
            teacher: {
                teacherID: teacher.teacherID,
                subjects: teacher.subjects
            },
            removedSubjects: trimmedSubjects.slice(0, removedCount)
        });

    } catch (err) {
        console.error("❌ Error removing subjects from teacher:", err);
        res.status(500).json({
            message: "Server error while removing subjects",
            errorCode: "INTERNAL_SERVER_ERROR"
        });
    }
};

// Update teacher subjects (replace all)
const updateTeacherSubjects = async (req, res) => {
    try {
        const { id } = req.params;
        const { subjects } = req.body;

        if (!subjects || (Array.isArray(subjects) && subjects.length === 0)) {
            return res.status(400).json({
                message: "At least one subject is required",
                errorCode: "MISSING_SUBJECTS"
            });
        }

        const subjectsArray = Array.isArray(subjects) ? subjects : [subjects];

        // Validate subject names
        if (subjectsArray.some(subject => typeof subject !== 'string' || subject.trim() === '')) {
            return res.status(400).json({
                message: "All subjects must be non-empty strings",
                errorCode: "INVALID_SUBJECT_FORMAT"
            });
        }

        const teacher = await Teacher.findOne({ teacherID: id });
        if (!teacher) {
            return res.status(404).json({
                message: "Teacher not found",
                errorCode: "TEACHER_NOT_FOUND"
            });
        }

        const oldSubjects = [...teacher.subjects];
        teacher.subjects = subjectsArray.map(s => s.trim());

        await teacher.save();

        console.log(`✅ Updated subjects for teacher ${teacher.teacherID}: ${oldSubjects.length} → ${teacher.subjects.length}`);

        res.status(200).json({
            message: "Teacher subjects updated successfully",
            teacher: {
                teacherID: teacher.teacherID,
                subjects: teacher.subjects
            },
            previousSubjects: oldSubjects,
            currentSubjects: teacher.subjects
        });

    } catch (err) {
        console.error("❌ Error updating teacher subjects:", err);
        res.status(500).json({
            message: "Server error while updating subjects",
            errorCode: "INTERNAL_SERVER_ERROR"
        });
    }
};

// Get teachers by subject
const getTeachersBySubject = async (req, res) => {
    try {
        const { subject } = req.params;

        const teachers = await Teacher.find({
            subjects: { $in: [subject] },
            status: 'active'
        }).select('teacherID firstName lastName department subjects');

        res.status(200).json({
            subject: subject,
            teachers: teachers,
            count: teachers.length
        });

    } catch (err) {
        console.error("❌ Error fetching teachers by subject:", err);
        res.status(500).json({
            message: "Server error while fetching teachers by subject",
            errorCode: "INTERNAL_SERVER_ERROR"
        });
    }
};

module.exports = {
    getAllTeachers,
    getTeacherById,
    createTeacher,
    updateTeacher,
    deleteTeacher,
    addSubjectsToTeacher,
    removeSubjectsFromTeacher,
    updateTeacherSubjects,
    getTeachersBySubject
};
