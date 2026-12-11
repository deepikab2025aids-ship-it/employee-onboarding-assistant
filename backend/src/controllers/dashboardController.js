const Employee = require('../models/Employee');
const Task = require('../models/Task');
const { getOrSet } = require('../services/cache');
exports.stats = async (req, res, next) => {
  try {
    const stats = await getOrSet('dashboard:stats', 60, async () => ({
      employees: await Employee.countDocuments(),
      tasks: await Task.countDocuments(),
      completedTasks: await Task.countDocuments({ status: 'completed' }),
      pendingTasks: await Task.countDocuments({ status: { $ne: 'completed' } })
    }));
    res.json(stats);
  } catch (e) { next(e); }
};
