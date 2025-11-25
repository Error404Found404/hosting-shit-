exports.validateStudentLogin = async (req, res, next) => {
    try {
        const { studentID, password } = req.body;

        // Check if required fields are present
        if (!studentID || !password) {
            return res.status(400).json({
                message: "Student ID and password are required"
            });
        }

        // Check if fields are not empty strings
        if (studentID.trim() === '' || password.trim() === '') {
            return res.status(400).json({
                message: "Student ID and password cannot be empty"
            });
        }

        next();

    } catch (error) {
        console.error("Validation middleware error:", error);
        return res.status(500).json({
            message: "Server error during validation"
        });
    }
};

exports.validateTeacherLogin = async (req, res, next) => {
    try {
        const { teacherID, password } = req.body;

        // Check if required fields are present
        if (!teacherID || !password) {
            return res.status(400).json({
                message: "Teacher ID and password are required"
            });
        }

        // Check if fields are not empty strings
        if (teacherID.trim() === '' || password.trim() === '') {
            return res.status(400).json({
                message: "Teacher ID and password cannot be empty"
            });
        }

        next();

    } catch (error) {
        console.error("Teacher validation middleware error:", error);
        return res.status(500).json({
            message: "Server error during teacher validation"
        });
    }
};

exports.validateAdminLogin = async (req, res, next) => {
    try {
        const { adminID, username, password } = req.body;

        // Accept either adminID or username
        const adminIdentifier = adminID || username;

        // Check if required fields are present
        if (!adminIdentifier || !password) {
            return res.status(400).json({
                message: "Admin ID/Username and password are required"
            });
        }

        // Check if fields are not empty strings
        if (adminIdentifier.trim() === '' || password.trim() === '') {
            return res.status(400).json({
                message: "Admin ID/Username and password cannot be empty"
            });
        }

        // Add the resolved adminID to the request for the controller
        req.body.adminID = adminIdentifier;

        next();

    } catch (error) {
        console.error("Admin validation middleware error:", error);
        return res.status(500).json({
            message: "Server error during admin validation"
        });
    }
};

// Enhanced Student Validation
exports.validateStudentData = async (req, res, next) => {
    try {
        const {
            studentID,
            firstName,
            lastName,
            fathersName,
            mothersName,
            address,
            grade,
            classId,
            className,
            section,
            email,
            password,
            phone,
            parentPhone,
            dateOfBirth
        } = req.body;

        const errors = [];

        // Required field validation
        if (!studentID || studentID.trim() === '') {
            errors.push("Student ID is required");
        }
        if (!firstName || firstName.trim() === '') {
            errors.push("First name is required");
        }
        if (!fathersName || fathersName.trim() === '') {
            errors.push("Father's name is required");
        }
        if (!mothersName || mothersName.trim() === '') {
            errors.push("Mother's name is required");
        }
        if (!address || address.trim() === '') {
            errors.push("Address is required");
        }
        if (!grade) {
            errors.push("Grade is required");
        }
        if (!classId) {
            errors.push("Class selection is required");
        }
        if (!className || className.trim() === '') {
            errors.push("Class name is required");
        }
        if (!section || section.trim() === '') {
            errors.push("Section is required");
        }
        if (!email || email.trim() === '') {
            errors.push("Email is required");
        }
        if (!password || password.length < 6) {
            errors.push("Password must be at least 6 characters long");
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email && !emailRegex.test(email)) {
            errors.push("Please provide a valid email address");
        }

        // Student ID format validation (alphanumeric, 3-20 characters)
        if (studentID && !/^[a-zA-Z0-9]{3,20}$/.test(studentID)) {
            errors.push("Student ID must be 3-20 alphanumeric characters");
        }

        // Phone number validation (if provided)
        const phoneRegex = /^[0-9]{10,15}$/;
        if (phone && !phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''))) {
            errors.push("Please provide a valid phone number");
        }
        if (parentPhone && !phoneRegex.test(parentPhone.replace(/[\s\-\(\)]/g, ''))) {
            errors.push("Please provide a valid parent phone number");
        }

        // Grade validation
        const validGrades = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
        if (grade && !validGrades.includes(grade.toString())) {
            errors.push("Grade must be between 1 and 12");
        }

        // Date of birth validation (if provided)
        if (dateOfBirth) {
            const birthDate = new Date(dateOfBirth);
            const today = new Date();
            const age = today.getFullYear() - birthDate.getFullYear();

            if (isNaN(birthDate.getTime()) || birthDate > today || age > 25 || age < 3) {
                errors.push("Please provide a valid date of birth (age 3-25)");
            }
        }

        if (errors.length > 0) {
            return res.status(400).json({
                message: "Validation failed",
                errors: errors
            });
        }

        next();

    } catch (error) {
        console.error("Student validation middleware error:", error);
        return res.status(500).json({
            message: "Server error during student validation"
        });
    }
};

// Enhanced Teacher Validation
exports.validateTeacherData = async (req, res, next) => {
    try {
        // 🔍 MIDDLEWARE-LEVEL PASSWORD DEBUGGING
        console.log("🔍 MIDDLEWARE VALIDATION - PASSWORD ANALYSIS:");
        console.log("- Request body type:", typeof req.body);
        console.log("- Request body keys:", Object.keys(req.body || {}));
        console.log("- Password field present:", req.body?.hasOwnProperty('password') || false);
        console.log("- Password value:", req.body?.password ? 'PRESENT' : 'MISSING');
        console.log("- Full request body:", JSON.stringify(req.body, null, 2));

        const {
            teacherID,
            name,
            email,
            phone,
            subjects,
            department,
            password, // ← ADD PASSWORD VALIDATION
            address,  // ← ADD ADDRESS VALIDATION
            status
        } = req.body;

        console.log("✅ Password destructured successfully:", password ? 'YES' : 'NO');
        console.log("🔑 Password type:", typeof password);
        console.log("🔑 Password length:", password?.length || 0);

        // Ensure subjects is defined for validation
        const subjectsValue = subjects;

        const errors = [];

        // Required field validation
        if (!teacherID || teacherID.trim() === '') {
            errors.push("Teacher ID is required");
        }
        if (!name || name.trim() === '') {
            errors.push("Name is required");
        }
        if (!email || email.trim() === '') {
            errors.push("Email is required");
        }
        if (!phone || phone.trim() === '') {
            errors.push("Phone number is required");
        }
        if (!subjectsValue || (Array.isArray(subjectsValue) && subjectsValue.length === 0) || (!Array.isArray(subjectsValue) && subjectsValue.trim() === '')) {
            errors.push("At least one subject is required");
        }
        if (!department || department.trim() === '') {
            errors.push("Department is required");
        }
        if (!password || password.trim() === '') {
            errors.push("Password is required");
        } else if (password.length < 6) {
            errors.push("Password must be at least 6 characters long");
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email && !emailRegex.test(email)) {
            errors.push("Please provide a valid email address");
        }

        // Teacher ID format validation (alphanumeric, 3-20 characters)
        if (teacherID && !/^[a-zA-Z0-9]{3,20}$/.test(teacherID)) {
            errors.push("Teacher ID must be 3-20 alphanumeric characters");
        }

        // Phone number validation
        const phoneRegex = /^[0-9]{10,15}$/;
        if (phone && !phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''))) {
            errors.push("Please provide a valid phone number");
        }

        // Subject validation (array of strings)
        if (subjectsValue) {
            const subjectsArray = Array.isArray(subjectsValue) ? subjectsValue : [subjectsValue];
            if (subjectsArray.some(sub => typeof sub !== 'string' || sub.trim() === '')) {
                errors.push("All subjects must be non-empty strings");
            }
        }

        if (errors.length > 0) {
            return res.status(400).json({
                message: "Validation failed",
                errors: errors
            });
        }

        next();

    } catch (error) {
        console.error("Teacher validation middleware error:", error);
        return res.status(500).json({
            message: "Server error during teacher validation"
        });
    }
};