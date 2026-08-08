const mongoose = require('mongoose');
const Task = require('../models/Task');
const Topic = require('../models/Topic');
const User = require('../models/User');
const { recalculateUserTopicPriorities } = require('./priorityAlgorithm');
const { inMemoryStore } = require('./inMemoryStore');

const getFormattedDate = (dateObj = new Date()) => {
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const rescheduleMissedTasks = async (userId) => {
  const todayStr = getFormattedDate();

  if (mongoose.connection.readyState === 1) {
    try {
      const pastPendingTasks = await Task.find({
        user: userId,
        status: 'pending',
        date: { $lt: todayStr }
      });

      for (const task of pastPendingTasks) {
        task.status = 'missed';
        await task.save();
        await Topic.findByIdAndUpdate(task.topic, { $inc: { overdueCount: 1 } });
      }
      await recalculateUserTopicPriorities(userId);
      return;
    } catch (err) {
      console.warn('[Reschedule Warning]: Fallback mode active');
    }
  }

  // Fallback in-memory
  inMemoryStore.tasks.forEach(t => {
    if (t.date < todayStr && t.status === 'pending') {
      t.status = 'missed';
    }
  });
  await recalculateUserTopicPriorities(userId);
};

const generateDailySchedule = async (userId, targetDateStr = getFormattedDate()) => {
  await rescheduleMissedTasks(userId);

  if (mongoose.connection.readyState === 1) {
    try {
      const existingTasks = await Task.find({ user: userId, date: targetDateStr })
        .populate('topic')
        .populate('subject');

      if (existingTasks.length > 0) {
        return existingTasks;
      }

      const user = await User.findById(userId);
      const totalAvailableMinutes = Math.round((user?.availableHoursPerDay || 4) * 60);

      const topics = await Topic.find({
        user: userId,
        status: { $ne: 'Mastered' }
      }).sort({ priorityScore: -1 });

      let remainingMinutes = totalAvailableMinutes;
      for (const topic of topics) {
        if (remainingMinutes <= 0) break;
        const topicNeededMinutes = Math.max(15, topic.estimatedMinutes - topic.completedMinutes);
        const allocatedMinutes = Math.min(remainingMinutes, topicNeededMinutes, 50);

        if (allocatedMinutes < 15) continue;

        await Task.create({
          user: userId,
          topic: topic._id,
          subject: topic.subject,
          date: targetDateStr,
          allocatedMinutes,
          completedMinutes: 0,
          status: 'pending',
          priorityAtScheduleTime: topic.priorityScore,
          isRescheduled: false
        });

        remainingMinutes -= allocatedMinutes;
      }

      return await Task.find({ user: userId, date: targetDateStr })
        .populate('topic')
        .populate('subject');
    } catch (err) {
      console.warn('[Generate Schedule Warning]: Fallback mode active');
    }
  }

  // In-Memory schedule fallback
  return inMemoryStore.tasks;
};

module.exports = {
  getFormattedDate,
  rescheduleMissedTasks,
  generateDailySchedule
};
