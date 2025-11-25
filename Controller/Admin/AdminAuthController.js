
const Admin = require('../../Models/Admin');
const bcrypt = require('bcrypt');
const { generateToken } = require('../../utlis/jwtHelpers');

// Admin Login
exports.login = async (req, res) => {
    const { adminID, password } = req.body;

    if (!adminID || !password) {
        return res.status(400).json({
            message: "Admin ID and password are required"
        });
    }

    try {
        const admin = await Admin.findOne({ adminID });
        if (!admin) {
            return res.status(404).json({ message: "Invalid admin credentials" });
        }

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid admin credentials" });
        }

        // Update last login
        await Admin.findByIdAndUpdate(admin._id, { lastLoginAt: new Date() });

        // Generate token
        const token = generateToken({
            adminID: admin.adminID
        });

        res.status(200).json({
            message: "Login successful",
            token: token,
            admin: {
                _id: admin._id,
                adminID: admin.adminID,
                firstName: admin.firstName,
                lastName: admin.lastName,
                email: admin.email
            }
        });

    } catch (err) {
        console.error("Admin login error:", err);
        res.status(500).json({ message: "Server error during login" });
    }
};

// Admin Logout
exports.logout = async (req, res) => {
    try {
        res.status(200).json({ message: "Logout successful" });
    } catch (err) {
        console.error("Admin logout error:", err);
        res.status(500).json({ message: "Server error during logout" });
    }
};

// Admin Token Verification
exports.verify = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ valid: false, message: "No token provided" });
        }

        const { verifyToken } = require('../../utlis/jwtHelpers');
        const decoded = verifyToken(token);

        const admin = await Admin.findOne({ adminID: decoded.adminID });
        if (!admin) {
            return res.status(401).json({ valid: false, message: "Admin not found" });
        }

        res.status(200).json({
            valid: true,
            admin: {
                _id: admin._id,
                adminID: admin.adminID,
                firstName: admin.firstName,
                lastName: admin.lastName,
                email: admin.email
            }
        });

    } catch (err) {
        console.error("Admin token verification error:", err);
        res.status(401).json({ valid: false, message: "Invalid token" });
    }
};

