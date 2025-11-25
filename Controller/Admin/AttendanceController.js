const Attendance = require('../../Models/Attendance');

// Get all attendance records (admin view)
exports.getAllAttendance = async (req, res) => {
    try {
        const attendance = await Attendance.find({})
            .populate('studentID', 'name studentID')
            .populate('markedBy', 'name')
            .sort({ date: -1 });

        res.status(200).json(attendance);
    } catch (error) {
        console.error('Get all attendance error:', error);
        res.status(500).json({
            message: 'Error fetching attendance records',
            error: error.message
        });
    }
};

// Get attendance by student ID
exports.getAttendanceByStudent = async (req, res) => {
    try {
        const { studentId } = req.params;
        const attendance = await Attendance.find({ studentID: studentId })
            .populate('markedBy', 'name')
            .sort({ date: -1 });

        res.status(200).json(attendance);
    } catch (error) {
        console.error('Get attendance by student error:', error);
        res.status(500).json({
            message: 'Error fetching student attendance',
            error: error.message
        });
    }
};

// Get attendance by class ID
exports.getAttendanceByClass = async (req, res) => {
    try {
        const { classId } = req.params;
        const attendance = await Attendance.find({ classId })
            .populate('studentID', 'name studentID')
            .populate('markedBy', 'name')
            .sort({ date: -1 });

        res.status(200).json(attendance);
    } catch (error) {
        console.error('Get attendance by class error:', error);
        res.status(500).json({
            message: 'Error fetching class attendance',
            error: error.message
        });
    }
};

// Get attendance by date
exports.getAttendanceByDate = async (req, res) => {
    try {
        const { date } = req.params;
        const attendance = await Attendance.find({ date })
            .populate('studentID', 'name studentID')
            .populate('markedBy', 'name')
            .sort({ timestamp: -1 });

        res.status(200).json(attendance);
    } catch (error) {
        console.error('Get attendance by date error:', error);
        res.status(500).json({
            message: 'Error fetching attendance by date',
            error: error.message
        });
    }
};

// Mark attendance (create new record)
exports.markAttendance = async (req, res) => {
    try {
        const attendanceData = {
            ...req.body,
            markedBy: req.adminID
        };

        const attendance = new Attendance(attendanceData);
        await attendance.save();

        // Populate the saved attendance for response
        await attendance.populate('studentID', 'name studentID');
        await attendance.populate('markedBy', 'name');

        res.status(201).json(attendance);
    } catch (error) {
        console.error('Mark attendance error:', error);
        res.status(500).json({
            message: 'Error marking attendance',
            error: error.message
        });
    }
};

// Update attendance record
exports.updateAttendance = async (req, res) => {
    try {
        const { id } = req.params;

        const attendance = await Attendance.findByIdAndUpdate(
            id,
            req.body,
            { new: true, runValidators: true }
        ).populate('studentID', 'name studentID')
         .populate('markedBy', 'name');

        if (!attendance) {
            return res.status(404).json({ message: 'Attendance record not found' });
        }

        res.status(200).json(attendance);
    } catch (error) {
        console.error('Update attendance error:', error);
        res.status(500).json({
            message: 'Error updating attendance',
            error: error.message
        });
    }
};

// Delete attendance record
exports.deleteAttendance = async (req, res) => {
    try {
        const { id } = req.params;

        const attendance = await Attendance.findByIdAndDelete(id);

        if (!attendance) {
            return res.status(404).json({ message: 'Attendance record not found' });
        }

        res.status(200).json({ message: 'Attendance record deleted successfully' });
    } catch (error) {
        console.error('Delete attendance error:', error);
        res.status(500).json({
            message: 'Error deleting attendance record',
            error: error.message
        });
    }
};