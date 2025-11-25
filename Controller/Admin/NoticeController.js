const Notice = require('../../Models/Notice');

// Get all notices (admin view)
exports.getAllNotices = async (req, res) => {
    try {
        const notices = await Notice.find({})
            .populate('createdBy', 'name')
            .sort({ createdAt: -1 });

        res.status(200).json(notices);
    } catch (error) {
        console.error('Get all notices error:', error);
        res.status(500).json({
            message: 'Error fetching notices',
            error: error.message
        });
    }
};

// Get notice by ID
exports.getNoticeById = async (req, res) => {
    try {
        const { id } = req.params;
        const notice = await Notice.findById(id)
            .populate('createdBy', 'name');

        if (!notice) {
            return res.status(404).json({ message: 'Notice not found' });
        }

        res.status(200).json(notice);
    } catch (error) {
        console.error('Get notice by ID error:', error);
        res.status(500).json({
            message: 'Error fetching notice',
            error: error.message
        });
    }
};

// Create new notice
exports.createNotice = async (req, res) => {
    try {
        const noticeData = {
            ...req.body,
            createdBy: req.adminID || "admin"
        };

        const notice = new Notice(noticeData);
        await notice.save();

        // Populate the saved notice for response
        await notice.populate('createdBy', 'name');

        res.status(201).json(notice);
    } catch (error) {
        console.error('Create notice error:', error);
        res.status(500).json({
            message: 'Error creating notice',
            error: error.message
        });
    }
};

// Update notice
exports.updateNotice = async (req, res) => {
    try {
        const { id } = req.params;

        const notice = await Notice.findByIdAndUpdate(
            id,
            req.body,
            { new: true, runValidators: true }
        ).populate('createdBy', 'name');

        if (!notice) {
            return res.status(404).json({ message: 'Notice not found' });
        }

        res.status(200).json(notice);
    } catch (error) {
        console.error('Update notice error:', error);
        res.status(500).json({
            message: 'Error updating notice',
            error: error.message
        });
    }
};

// Delete notice
exports.deleteNotice = async (req, res) => {
    try {
        const { id } = req.params;

        const notice = await Notice.findByIdAndDelete(id);

        if (!notice) {
            return res.status(404).json({ message: 'Notice not found' });
        }

        res.status(200).json({ message: 'Notice deleted successfully' });
    } catch (error) {
        console.error('Delete notice error:', error);
        res.status(500).json({
            message: 'Error deleting notice',
            error: error.message
        });
    }
};

// Toggle notice active status
exports.toggleNoticeStatus = async (req, res) => {
    try {
        const { id } = req.params;

        const notice = await Notice.findById(id);
        if (!notice) {
            return res.status(404).json({ message: 'Notice not found' });
        }

        notice.isActive = !notice.isActive;
        await notice.save();

        await notice.populate('createdBy', 'name');

        res.status(200).json(notice);
    } catch (error) {
        console.error('Toggle notice status error:', error);
        res.status(500).json({
            message: 'Error updating notice status',
            error: error.message
        });
    }
};