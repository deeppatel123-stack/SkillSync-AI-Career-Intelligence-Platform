const express = require('express');
const router = express.Router();
const { requireAuth, requireAdmin, requireCompany } = require('../middleware/authMiddleware');
const stats = require('../controllers/statisticsController');

router.get('/college/statistics', requireAuth, requireAdmin, stats.getCollegeStatistics);
router.get('/company/statistics', requireAuth, requireCompany, stats.getCompanyStatistics);

module.exports = router;
