const Student = require('../../Models/Student');
const Teacher = require('../../Models/Teacher');
const Class = require('../../Models/Class');
const Notice = require('../../Models/Notice');
const Audit = require('../../Models/Audit');

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
    try {
        // Get counts from all models
        const totalStudents = await Student.countDocuments({ status: 'active' });
        const totalTeachers = await Teacher.countDocuments({ status: 'active' });
        const totalClasses = await Class.countDocuments({});
        const totalNotices = await Notice.countDocuments({ isActive: true });

        // Get recent activities count (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const recentActivities = await Audit.countDocuments({
            timestamp: { $gte: thirtyDaysAgo }
        });

        res.status(200).json({
            totalStudents,
            totalTeachers,
            totalClasses,
            totalNotices,
            recentActivities
        });

    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({
            message: 'Error fetching dashboard statistics',
            error: error.message
        });
    }
};

// Get recent activities
exports.getRecentActivities = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;

        // Get recent audit logs
        const activities = await Audit.find({})
            .sort({ timestamp: -1 })
            .limit(limit)
            .populate('performedBy', 'name')
            .lean();

        // Format activities for frontend
        const formattedActivities = activities.map(activity => ({
            id: activity._id,
            type: activity.action || 'system',
            action: activity.action || 'System activity',
            target: activity.target || 'N/A',
            timestamp: activity.timestamp,
            performedBy: activity.performedBy?.name || 'System'
        }));

        res.status(200).json(formattedActivities);

    } catch (error) {
        console.error('Recent activities error:', error);
        res.status(500).json({
            message: 'Error fetching recent activities',
            error: error.message
        });
    }
};