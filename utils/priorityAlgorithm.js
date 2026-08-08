const mongoose = require('mongoose');
const Exam = require('../models/Exam');
const Task = require('../models/Task');
const { inMemoryStore } = require('./inMemoryStore');

/**
 * Calculates dynamic priority score for a single topic.
 */
const calculateTopicPriority = async (topic, userId) => {
  if (topic.status === 'Mastered') {
    return 0;
  }

  let examScore = 0;
  let difficultyScore = (topic.difficulty || 3) * 15;
  let workloadScore = 0;
  let overdueScore = 0;
  let statusScore = 0;

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  if (mongoose.connection.readyState === 1) {
    try {
      const exams = await Exam.find({
        user: userId,
        subject: topic.subject,
        isCompleted: false,
        examDate: { $gte: now }
      }).sort({ examDate: 1 });

      if (exams && exams.length > 0) {
        const nearestExam = exams[0];
        const examDate = new Date(nearestExam.examDate);
        examDate.setHours(0, 0, 0, 0);

        const daysUntilExam = Math.max(0, Math.ceil((examDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
        const weight = nearestExam.weight || 3;

        if (daysUntilExam <= 1) examScore = 200 * weight;
        else if (daysUntilExam <= 3) examScore = 150 * weight;
        else if (daysUntilExam <= 7) examScore = 100 * weight;
        else examScore = Math.max(5, 30 * weight - daysUntilExam);
      }

      const missedTasksCount = await Task.countDocuments({
        user: userId,
        topic: topic._id,
        status: 'missed'
      });
      overdueScore = missedTasksCount * 25;
    } catch (err) {
      console.warn('[Priority Calc Warning]: Using fallback calculation');
    }
  } else {
    // In-memory priority calculation fallback
    const exams = inMemoryStore.exams.filter(e => !e.isCompleted);
    if (exams.length > 0) {
      const daysUntilExam = Math.max(0, Math.ceil((new Date(exams[0].examDate) - now) / (1000 * 60 * 60 * 24)));
      examScore = Math.max(20, 150 - daysUntilExam * 10);
    }
  }

  const remainingMinutes = Math.max(0, (topic.estimatedMinutes || 60) - (topic.completedMinutes || 0));
  if (topic.estimatedMinutes > 0) {
    const remainingRatio = remainingMinutes / topic.estimatedMinutes;
    workloadScore = Math.round(remainingRatio * 40 + Math.min(30, remainingMinutes / 10));
  }

  if (topic.status === 'Not Started') statusScore = 25;
  else if (topic.status === 'In Progress') statusScore = 15;

  return Math.max(1, Math.round(examScore + difficultyScore + workloadScore + overdueScore + statusScore));
};

const recalculateUserTopicPriorities = async (userId) => {
  if (mongoose.connection.readyState === 1) {
    try {
      const Topic = require('../models/Topic');
      const topics = await Topic.find({ user: userId });
      const updatePromises = topics.map(async (topic) => {
        topic.priorityScore = await calculateTopicPriority(topic, userId);
        return topic.save();
      });
      await Promise.all(updatePromises);
      return;
    } catch (err) {
      console.warn('[Recalculate Error]: Fallback mode active');
    }
  }

  // In-memory recalculation
  for (const t of inMemoryStore.topics) {
    t.priorityScore = await calculateTopicPriority(t, userId);
  }
};

module.exports = {
  calculateTopicPriority,
  recalculateUserTopicPriorities
};
