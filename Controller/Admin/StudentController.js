
const Student = require('../../Models/Student');
const bcrypt = require('bcrypt');

// 📝 ADD NEW STUDENT - Enhanced with comprehensive validation and error handling
const addStudent = async (req, res) => {
    let newStudent = null;

    try {
        const {
            studentID,
            firstName,
            lastName,
            fathersName,
            mothersName,
            Address,
            grade,
            classId,
            email,
            password,
            section,
            phone,
            parentPhone,
            dateOfBirth,
            enrollmentDate
        } = req.body;

        console.log("📥 Add Student Request Body:", {
            studentID,
            firstName,
            lastName,
            fathersName,
            mothersName,
            grade,
            section,
            email,
            phone,
            parentPhone,
            hasDateOfBirth: !!dateOfBirth,
            hasEnrollmentDate: !!enrollmentDate
        });

        // Enhanced field validation with detailed error messages
        const requiredFields = {
            studentID: "Student ID",
            firstName: "First name",
            fathersName: "Father's name",
            mothersName: "Mother's name",
            Address: "Address",
            grade: "Grade",
            classId: "Class ID",
            section: "Section",
            email: "Email"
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

        // 🌟 Check for duplicate studentID or email with detailed logging
        const existingStudent = await Student.findOne({
            $or: [{ studentID: studentID.trim() }, { email: email.trim().toLowerCase() }]
        });

        if (existingStudent) {
            if (existingStudent.studentID === studentID.trim()) {
                return res.status(409).json({
                    message: "Student ID already exists",
                    field: "studentID",
                    value: studentID,
                    errorCode: "DUPLICATE_STUDENT_ID"
                });
            }
            if (existingStudent.email.toLowerCase() === email.trim().toLowerCase()) {
                return res.status(409).json({
                    message: "Email already exists",
                    field: "email",
                    value: email,
                    errorCode: "DUPLICATE_EMAIL"
                });
            }
        }

        // 🔒 Hash password with enhanced security (generate default if not provided)
        const passwordToHash = password || `Student@${studentID.trim()}2024`;
        const hashedPassword = await bcrypt.hash(passwordToHash, 12);

        // 📦 Create new student with comprehensive data
        newStudent = new Student({
            studentID: studentID.trim(),
            firstName: firstName.trim(),
            lastName: lastName ? lastName.trim() : '',
            fathersName: fathersName.trim(),
            mothersName: mothersName.trim(),
            address: Address.trim(),
            grade: parseInt(grade),
            classId: classId.trim(),
            section: section.trim(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            phone: phone ? phone.trim() : '',
            parentPhone: parentPhone ? parentPhone.trim() : '',
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
            enrollmentDate: enrollmentDate ? new Date(enrollmentDate) : new Date(),
            status: 'active'
        });

        // Validate the student object before saving
        const validationError = newStudent.validateSync();
        if (validationError) {
            return res.status(400).json({
                message: "Data validation failed",
                errors: Object.values(validationError.errors).map(err => err.message),
                errorCode: "VALIDATION_ERROR"
            });
        }

        await newStudent.save();

        console.log("✅ Student created successfully:", {
            studentID: newStudent.studentID,
            name: `${newStudent.firstName} ${newStudent.lastName || ''}`.trim(),
            grade: newStudent.grade,
            section: newStudent.section
        });

        res.status(201).json({
            message: "Student added successfully",
            student: {
                _id: newStudent._id,
                studentID: newStudent.studentID,
                firstName: newStudent.firstName,
                lastName: newStudent.lastName,
                email: newStudent.email,
                grade: newStudent.grade,
                classId: newStudent.classId,
                section: newStudent.section,
                status: newStudent.status
            },
            success: true
        });

    } catch (err) {
        console.error("❌ Error adding student:", {
            error: err.message,
            stack: err.stack,
            studentID: req.body.studentID
        });

        // Handle MongoDB duplicate key errors
        if (err.code === 11000) {
            const field = Object.keys(err.keyPattern)[0];
            const value = err.keyValue[field];
            return res.status(409).json({
                message: `${field === 'studentID' ? 'Student ID' : 'Email'} already exists`,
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
            message: "Server error while adding student",
            errorCode: "INTERNAL_SERVER_ERROR",
            ...(process.env.NODE_ENV === 'development' && { details: err.message })
        });
    }
};

// 🗑️ DELETE STUDENT
const deleteStudent = async (req, res) => {
    const { id } = req.params;

    try {
        const deletedStudent = await Student.findByIdAndDelete(id);
        if (!deletedStudent) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.status(200).json({ message: "Student deleted successfully" });
    } catch (err) {
        console.error("❌ Error deleting student:", err);
        res.status(500).json({ message: "Server error while deleting student" });
    }
};

// 📦 GET ALL STUDENTS
const getAllStudents = async (req, res) => {
    try {
        const students = await Student.find().sort({ createdAt: -1 });
        res.status(200).json(students);
    } catch (err) {
        console.error("❌ Error fetching students:", err);
        res.status(500).json({ message: "Server error while fetching students" });
    }
};

// 🔍 GET STUDENT BY ID
const getStudentById = async (req, res) => {
    const { id } = req.params;

    try {
        const student = await Student.findById(id);
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.status(200).json(student);
    } catch (err) {
        console.error("❌ Error fetching student:", err);
        res.status(500).json({ message: "Server error while fetching student" });
    }
};

// 🔄 UPDATE STUDENT - Enhanced with comprehensive validation and error handling
const updateStudent = async (req, res) => {
    const { id } = req.params;
    const updates = req.body;

    try {
        console.log("🔄 Update Student Request:", {
            studentId: id,
            updates: {
                ...updates,
                password: updates.password ? '[REDACTED]' : undefined
            }
        });

        // Enhanced field mapping to handle both lowercase and capitalized field names
        const mappedUpdates = {
            studentID: updates.studentID,
            firstName: updates.firstName,
            lastName: updates.lastName || '',
            fathersName: updates.fathersName,
            mothersName: updates.mothersName,
            address: updates.address,
            classId: updates.classId,
            section: updates.section,
            grade: parseInt(updates.grade),
            email: updates.email.toLowerCase(),
            phone: updates.phone || '',
            parentPhone: updates.parentPhone || '',
            dateOfBirth: updates.dateOfBirth ? new Date(updates.dateOfBirth) : null,
            status: updates.status || 'active'
        };

        // Remove undefined values
        Object.keys(mappedUpdates).forEach(key => {
            if (mappedUpdates[key] === undefined) {
                delete mappedUpdates[key];
            }
        });

        // Handle password update if provided
        if (updates.password) {
            mappedUpdates.password = await bcrypt.hash(updates.password, 12);
        }

        // Validate critical fields if they're being updated
        const criticalFields = ['studentID', 'email'];
        const updatedFields = Object.keys(mappedUpdates);
        const hasCriticalUpdates = criticalFields.some(field => updatedFields.includes(field));

        if (hasCriticalUpdates) {
            // Check for duplicates if critical fields are being updated
            const duplicateCheck = {};
            criticalFields.forEach(field => {
                if (mappedUpdates[field]) {
                    duplicateCheck[field] = mappedUpdates[field];
                }
            });

            if (Object.keys(duplicateCheck).length > 0) {
                const existingStudent = await Student.findOne({
                    $or: Object.entries(duplicateCheck).map(([field, value]) => ({
                        [field]: value
                    })),
                    _id: { $ne: id } // Exclude current student
                });

                if (existingStudent) {
                    if (existingStudent.studentID === mappedUpdates.studentID) {
                        return res.status(409).json({
                            message: "Student ID already exists",
                            field: "studentID",
                            value: mappedUpdates.studentID,
                            errorCode: "DUPLICATE_STUDENT_ID"
                        });
                    }
                    if (existingStudent.email === mappedUpdates.email) {
                        return res.status(409).json({
                            message: "Email already exists",
                            field: "email",
                            value: mappedUpdates.email,
                            errorCode: "DUPLICATE_EMAIL"
                        });
                    }
                }
            }
        }

        // Perform the update
        const updatedStudent = await Student.findByIdAndUpdate(
            id,
            mappedUpdates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedStudent) {
            return res.status(404).json({
                message: "Student not found",
                errorCode: "STUDENT_NOT_FOUND"
            });
        }

        console.log("✅ Student updated successfully:", {
            studentID: updatedStudent.studentID,
            name: `${updatedStudent.firstName} ${updatedStudent.lastName || ''}`.trim(),
            updatedFields: updatedFields
        });

        res.status(200).json({
            message: "Student updated successfully",
            student: {
                _id: updatedStudent._id,
                studentID: updatedStudent.studentID,
                firstName: updatedStudent.firstName,
                lastName: updatedStudent.lastName,
                email: updatedStudent.email,
                grade: updatedStudent.grade,
                classId: updatedStudent.classId,
                section: updatedStudent.section,
                status: updatedStudent.status
            },
            success: true
        });

    } catch (err) {
        console.error("❌ Error updating student:", {
            error: err.message,
            stack: err.stack,
            studentId: id,
            updates: {
                ...updates,
                password: updates.password ? '[REDACTED]' : undefined
            }
        });

        // Handle MongoDB duplicate key errors
        if (err.code === 11000) {
            const field = Object.keys(err.keyPattern)[0];
            const value = err.keyValue[field];
            return res.status(409).json({
                message: `${field === 'studentID' ? 'Student ID' : 'Email'} already exists`,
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
            message: "Server error while updating student",
            errorCode: "INTERNAL_SERVER_ERROR",
            ...(process.env.NODE_ENV === 'development' && { details: err.message })
        });
    }
};

module.exports = {
    addStudent,
    deleteStudent,
    getAllStudents,
    getStudentById,
    updateStudent
};
