const mongoose = require('mongoose');
const Task = require('../models/Task');
const Topic = require('../models/Topic');
const User = require('../models/User');
const { generateDailySchedule, rescheduleMissedTasks, getFormattedDate } = require('../utils/scheduleGenerator');
const { recalculateUserTopicPriorities } = require('../utils/priorityAlgorithm');
const { inMemoryStore } = require('../utils/inMemoryStore');

const getTodaySchedule = async (req, res, next) => {
  try {
    const todayStr = getFormattedDate();

    if (mongoose.connection.readyState === 1) {
      const schedule = await generateDailySchedule(req.user._id, todayStr);
      const totalAllocatedMinutes = schedule.reduce((sum, task) => sum + task.allocatedMinutes, 0);
      const completedMinutes = schedule.filter((t) => t.status === 'completed').reduce((sum, task) => sum + task.allocatedMinutes, 0);
      const progressPercentage = totalAllocatedMinutes > 0 ? Math.round((completedMinutes / totalAllocatedMinutes) * 100) : 0;

      return res.json({
        success: true,
        date: todayStr,
        totalTasks: schedule.length,
        totalAllocatedMinutes,
        completedMinutes,
        progressPercentage,
        schedule
      });
    }

    const schedule = inMemoryStore.tasks;
    const totalAllocatedMinutes = schedule.reduce((sum, task) => sum + task.allocatedMinutes, 0);
    const completedMinutes = schedule.filter((t) => t.status === 'completed').reduce((sum, task) => sum + task.allocatedMinutes, 0);
    const progressPercentage = totalAllocatedMinutes > 0 ? Math.round((completedMinutes / totalAllocatedMinutes) * 100) : 0;

    res.json({
      success: true,
      date: todayStr,
      totalTasks: schedule.length,
      totalAllocatedMinutes,
      completedMinutes,
      progressPercentage,
      schedule
    });
  } catch (error) {
    next(error);
  }
};

const generateSchedule = async (req, res, next) => {
  try {
    const { date } = req.body;
    const targetDateStr = date || getFormattedDate();
    const schedule = await generateDailySchedule(req.user._id, targetDateStr);
    res.json({ success: true, message: `Schedule generated for ${targetDateStr}`, count: schedule.length, schedule });
  } catch (error) {
    next(error);
  }
};

const updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (mongoose.connection.readyState === 1) {
      const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
      if (!task) return res.status(404).json({ success: false, error: 'Task not found' });
      task.status = status;
      if (status === 'completed') {
        task.completedMinutes = task.allocatedMinutes;
      }
      await task.save();
      const updated = await Task.findById(task._id).populate('topic').populate('subject');
      return res.json({ success: true, task: updated });
    }

    const task = inMemoryStore.tasks.find(t => t._id === req.params.id);
    if (task) {
      task.status = status;
      if (status === 'completed') task.completedMinutes = task.allocatedMinutes;
    }
    res.json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

const triggerReschedule = async (req, res, next) => {
  try {
    await rescheduleMissedTasks(req.user._id);
    const todayStr = getFormattedDate();
    const updatedSchedule = await generateDailySchedule(req.user._id, todayStr);
    res.json({
      success: true,
      message: 'Overdue tasks rescheduled and priorities recalculated',
      schedule: updatedSchedule
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTodaySchedule, generateSchedule, updateTaskStatus, triggerReschedule };
