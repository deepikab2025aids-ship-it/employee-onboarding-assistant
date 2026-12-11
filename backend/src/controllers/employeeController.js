
const Employee = require('../models/Employee');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { invalidate } = require('../services/cache');

exports.list = async (req, res, next) => {
  try {
    const employees = await Employee.find()
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 });

    res.json(employees);
  } catch (e) {
    next(e);
  }
};

exports.create = async (req, res, next) => {
  try {
    const {
      name, email, employeeCode,
      department, designation, joiningDate
    } = req.body;

    if (!name || !email || !employeeCode ||
        !department || !designation || !joiningDate) {
      return res.status(400).json({
        message: 'All employee fields are required'
      });
    }

    let user = await User.findOne({ email: email.toLowerCase() });
    let temporaryPassword = null;

    if (user && user.role === 'hr') {
      return res.status(409).json({
        message: 'This email belongs to an HR account'
      });
    }

    if (!user) {
      temporaryPassword = crypto.randomBytes(12).toString('hex');

      user = await User.create({
        name,
        email,
        password: await bcrypt.hash(temporaryPassword, 12),
        role: 'employee'
      });
    }

    const employee = await Employee.create({
      userId: user._id,
      employeeCode,
      department,
      designation,
      joiningDate
    });

    await invalidate('dashboard:stats');

    res.status(201).json({
      employee,
      temporaryPassword
    });
  } catch (e) {
    next(e);
  }
};
