const dashboardService = require('../services/dashboard.service');

const getDashboard = async (req, res, next) => {
    try {
        const { userId } = req.params;

        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        const data = await dashboardService.getDashboardData(userId);
        res.json(data);
    } catch (error) {
        next(error);
    }
};

const invalidateDashboardCache = async (req, res, next) => {
    try {
        const { userId } = req.params;

        if (!userId) {
            return res.status(400).json({ error: 'User ID is required' });
        }

        const success = await dashboardService.invalidateCache(userId);
        res.json({ message: success ? 'Cache invalidated' : 'Cache not available or invalidation failed' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getDashboard,
    invalidateDashboardCache
};
