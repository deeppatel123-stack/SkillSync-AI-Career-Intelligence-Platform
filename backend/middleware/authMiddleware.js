const User = require('../models/User');

async function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) return res.status(401).json({ success: false, message: 'Please login first' });

  try {
    const user = await User.findById(req.session.userId);
    if (!user || !user.isActive) {
      req.session.destroy(() => {});
      return res.status(401).json({ success: false, message: 'Session expired. Please login again.' });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
}

function optionalAuth(req, res, next) {
  if (!req.session?.userId) return next();
  return User.findOne({ _id: req.session.userId, isActive: true })
    .then((user) => { req.user = user; next(); })
    .catch(next);
}

function requireStudent(req, res, next) {
  if (req.user.role !== 'student') return res.status(403).json({ success: false, message: 'Students only' });
  next();
}

function requireOrganizer(req, res, next) {
  if (req.user.role !== 'college' && req.user.role !== 'company') return res.status(403).json({ success: false, message: 'Organizers only (college/company)' });
  next();
}

function requireVerifiedOrganization(req, res, next) {
  if (req.user.role === 'superadmin' || req.user.isVerified) return next();
  return res.status(403).json({ success: false, message: 'An administrator needs to verify this organization first.' });
}

function requireCollege(req, res, next) {
  if (req.user.role !== 'college' && req.user.role !== 'superadmin') return res.status(403).json({ success: false, message: 'College administration access required' });
  next();
}

function requireCompany(req, res, next) {
  if (req.user.role !== 'company' && req.user.role !== 'superadmin') return res.status(403).json({ success: false, message: 'Company recruiter access required' });
  next();
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'superadmin') return res.status(403).json({ success: false, message: 'Admin access required' });
  next();
}

module.exports = { requireAuth, optionalAuth, requireStudent, requireOrganizer, requireVerifiedOrganization, requireCollege, requireCompany, requireAdmin };
