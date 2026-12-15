const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { sendEmail } = require('../config/email');

function loginSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) return reject(error);
      req.session.userId = user._id.toString();
      req.session.save((saveError) => saveError ? reject(saveError) : resolve());
    });
  });
}

async function register(req, res) {
  try {
    const { name, email, password, role } = req.body;
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email: email.toLowerCase(), password: hashed, role });
    await loginSession(req, user);

    sendEmail({
      to: user.email, subject: 'Welcome to SkillSync',
      text: `Hi ${user.name}, your ${role} account was created successfully.`,
    }).catch(() => console.error('Welcome email delivery failed'));

    res.status(201).json({ success: true, message: 'Registration successful', user: user.toPublicJSON() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    if (!user.isActive) return res.status(403).json({ success: false, message: 'Account is deactivated' });
    if (user.role === 'superadmin') return res.status(403).json({ success: false, message: 'Please use the admin login page' });

    await loginSession(req, user);
    res.json({ success: true, message: 'Login successful', user: user.toPublicJSON() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function adminLogin(req, res) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase(), role: 'superadmin' });
    if (!user || !user.isActive) return res.status(401).json({ success: false, message: 'Invalid admin credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid admin credentials' });

    await loginSession(req, user);
    res.json({ success: true, message: 'Admin login successful', user: user.toPublicJSON() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

function logout(req, res) {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ success: false, message: 'Could not logout' });
    res.clearCookie('connect.sid');
    res.json({ success: true, message: 'Logged out successfully' });
  });
}

async function getMe(req, res) {
  res.json({ success: true, user: req.user.toPublicJSON() });
}

module.exports = { register, login, adminLogin, logout, getMe };
