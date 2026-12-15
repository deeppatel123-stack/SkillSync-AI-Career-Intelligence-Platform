const express = require('express');
const {
  scheduleInterview,
  getInterviews,
  updateInterviewStatus,
  deleteInterview,
} = require('../controllers/interviewController');
const { requireAuth, requireCompany, requireVerifiedOrganization } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);
router.use((req, res, next) => {
  if (['student', 'company', 'superadmin'].includes(req.user.role)) return next();
  return res.status(403).json({ success: false, message: 'Interview access is limited to participants and administrators' });
});

router.get('/', getInterviews);
router.post('/', requireCompany, requireVerifiedOrganization, scheduleInterview);
router.patch('/:id', updateInterviewStatus);
router.delete('/:id', deleteInterview);

module.exports = router;
