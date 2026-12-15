require('dotenv').config();

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');

async function createAdmin() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length < 14 || Buffer.byteLength(password) > 72) {
    throw new Error('Supply ADMIN_NAME, ADMIN_EMAIL and an ADMIN_PASSWORD of at least 14 characters and at most 72 bytes.');
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    if (await User.exists({ email })) throw new Error('That email is already in use.');
    await User.create({ name, email, password: await bcrypt.hash(password, 12), role: 'superadmin' });
    console.log('Administrator created.');
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
