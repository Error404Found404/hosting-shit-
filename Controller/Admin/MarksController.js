const Mark = require('../../Models/Marks');

// Get all marks (admin view)
exports.getAllMarks = async (req, res) => {
    try {
        const marks = await Mark.find({})
            .populate('studentID', 'name studentID')
            .populate('markedBy', 'name')
            .sort({ date: -1 });

        res.status(200).json(marks);
    } catch (error) {
        console.error('Get all marks error:', error);
        res.status(500).json({
            message: 'Error fetching marks',
            error: error.message
        });
    }
};

// Get marks by student ID
exports.getMarksByStudent = async (req, res) => {
    try {
        const { studentId } = req.params;
        const marks = await Mark.find({ studentID: studentId })
            .populate('markedBy', 'name')
            .sort({ date: -1 });

        res.status(200).json(marks);
    } catch (error) {
        console.error('Get marks by student error:', error);
        res.status(500).json({
            message: 'Error fetching student marks',
            error: error.message
        });
    }
};

// Get marks by class
exports.getMarksByClass = async (req, res) => {
    try {
        const { classId } = req.params;
        const marks = await Mark.find({ classId })
            .populate('studentID', 'name studentID')
            .populate('markedBy', 'name')
            .sort({ date: -1 });

        res.status(200).json(marks);
    } catch (error) {
        console.error('Get marks by class error:', error);
        res.status(500).json({
            message: 'Error fetching class marks',
            error: error.message
        });
    }
};

// Create new mark
exports.createMark = async (req, res) => {
    try {
        const markData = {
            ...req.body,
            markedBy: req.adminID
        };

        const mark = new Mark(markData);
        await mark.save();

        // Populate the saved mark for response
        await mark.populate('studentID', 'name studentID');
        await mark.populate('markedBy', 'name');

        res.status(201).json(mark);
    } catch (error) {
        console.error('Create mark error:', error);
        res.status(500).json({
            message: 'Error creating mark',
            error: error.message
        });
    }
};

// Update mark
exports.updateMark = async (req, res) => {
    try {
        const { id } = req.params;

        const mark = await Mark.findByIdAndUpdate(
            id,
            req.body,
            { new: true, runValidators: true }
        ).populate('studentID', 'name studentID')
         .populate('markedBy', 'name');

        if (!mark) {
            return res.status(404).json({ message: 'Mark not found' });
        }

        res.status(200).json(mark);
    } catch (error) {
        console.error('Update mark error:', error);
        res.status(500).json({
            message: 'Error updating mark',
            error: error.message
        });
    }
};

// Delete mark
exports.deleteMark = async (req, res) => {
    try {
        const { id } = req.params;

        const mark = await Mark.findByIdAndDelete(id);

        if (!mark) {
            return res.status(404).json({ message: 'Mark not found' });
        }

        res.status(200).json({ message: 'Mark deleted successfully' });
    } catch (error) {
        console.error('Delete mark error:', error);
        res.status(500).json({
            message: 'Error deleting mark',
            error: error.message
        });
    }
};