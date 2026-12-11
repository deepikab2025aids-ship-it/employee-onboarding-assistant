
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');

async function createHR() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const name = process.env.HR_NAME;
    const email = process.env.HR_EMAIL;
    const password = process.env.HR_PASSWORD;

    if (!name || !email || !password || password.length < 8) {
      throw new Error('Set HR_NAME, HR_EMAIL and HR_PASSWORD (8+ characters) in .env');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      existingUser.name = name;
      existingUser.password = hashedPassword;
      existingUser.role = 'hr';
      await existingUser.save();
    } else {
      await User.create({
        name,
        email,
        password: hashedPassword,
        role: 'hr'
      });
    }

    console.log('HR account created/updated successfully!');
    console.log('Email:', email);
  } catch (error) {
    console.error('HR setup failed:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createHR();
