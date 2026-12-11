const Task = require('../models/Task');
const Employee = require('../models/Employee');
const { invalidate } = require('../services/cache');
exports.list = async (req, res, next) => {
  try {
    if (req.user.role === 'hr') return res.json(await Task.find().populate('employeeId'));
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) return res.json([]);
    res.json(await Task.find({ employeeId: employee._id }));
  } catch (e) { next(e); }
};
exports.create = async (req, res, next) => {
  try {
    const { employeeId, title, description, dueDate } = req.body;
    if (!employeeId || !title) return res.status(400).json({ message: 'employeeId and title are required' });
    const task = await Task.create({ employeeId, title, description, dueDate });
    await invalidate('dashboard:stats');
    res.status(201).json(task);
  } catch (e) { next(e); }
};
exports.update = async (req, res, next) => {
  try {
    const allowed = ['pending', 'in_progress', 'completed'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid task status' });
    const task = await Task.findById(req.params.id).populate('employeeId');
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (req.user.role !== 'hr') {
      const own = await Employee.findOne({ userId: req.user._id });
      if (!own || String(task.employeeId._id) !== String(own._id)) return res.status(403).json({ message: 'Not your task' });
    }
    task.status = req.body.status; await task.save();
    await invalidate('dashboard:stats');
    res.json(task);
  } catch (e) { next(e); }
};
