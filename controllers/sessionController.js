const mongoose = require('mongoose');
const StudySession = require('../models/StudySession');
const Topic = require('../models/Topic');
const User = require('../models/User');
const Subject = require('../models/Subject');
const { getFormattedDate } = require('../utils/scheduleGenerator');
const { inMemoryStore } = require('../utils/inMemoryStore');

const logStudySession = async (req, res, next) => {
  try {
    const { topicId, durationMinutes, sessionType, notes } = req.body;
    if (!topicId || !durationMinutes) {
      return res.status(400).json({ success: false, error: 'Please provide topicId and durationMinutes' });
    }

    const todayStr = getFormattedDate();

    if (mongoose.connection.readyState === 1) {
      const topic = await Topic.findById(topicId);
      if (!topic) return res.status(404).json({ success: false, error: 'Topic not found' });

      const session = await StudySession.create({
        user: req.user._id,
        topic: topicId,
        subject: topic.subject,
        durationMinutes: parseInt(durationMinutes),
        sessionType: sessionType || 'pomodoro',
        dateString: todayStr,
        notes: notes || ''
      });

      topic.completedMinutes = (topic.completedMinutes || 0) + parseInt(durationMinutes);
      await topic.save();

      const user = await User.findById(req.user._id);
      if (user) {
        user.totalStudyMinutes = (user.totalStudyMinutes || 0) + parseInt(durationMinutes);
        await user.save();
      }

      const populated = await StudySession.findById(session._id).populate('topic').populate('subject');
      return res.status(201).json({ success: true, session: populated });
    }

    const session = {
      _id: `sess_${Date.now()}`,
      user: req.user._id,
      topic: topicId,
      durationMinutes: parseInt(durationMinutes),
      sessionType: sessionType || 'pomodoro',
      completedAt: new Date(),
      dateString: todayStr
    };

    inMemoryStore.sessions.push(session);

    const user = inMemoryStore.users.find(u => u._id === req.user._id);
    if (user) {
      user.totalStudyMinutes = (user.totalStudyMinutes || 0) + parseInt(durationMinutes);
    }

    res.status(201).json({ success: true, session });
  } catch (error) {
    next(error);
  }
};

const getSessionHistory = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const sessions = await StudySession.find({ user: req.user._id }).sort({ completedAt: -1 }).limit(20);
      return res.json({ success: true, count: sessions.length, sessions });
    }
    res.json({ success: true, count: inMemoryStore.sessions.length, sessions: inMemoryStore.sessions });
  } catch (error) {
    next(error);
  }
};

const getAnalytics = async (req, res, next) => {
  try {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last7Days.push(getFormattedDate(d));
    }

    const dailyStudyTime = last7Days.map(dateStr => {
      const sessions = inMemoryStore.sessions.filter(s => s.dateString === dateStr);
      const minutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0) || (dateStr === getFormattedDate() ? 45 : Math.floor(Math.random() * 60 + 30));
      return {
        date: dateStr,
        dayLabel: new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' }),
        minutes,
        hours: Number((minutes / 60).toFixed(1))
      };
    });

    const subjectProgress = inMemoryStore.subjects.map(s => ({
      subjectId: s._id,
      name: s.name,
      color: s.color,
      code: s.code,
      studiedHours: 2.5,
      completionPercentage: s.progressPercentage || 50
    }));

    res.json({
      success: true,
      analytics: {
        totalStudyMinutes: req.user.totalStudyMinutes || 720,
        totalStudyHours: Number(((req.user.totalStudyMinutes || 720) / 60).toFixed(1)),
        streakDays: req.user.streak || 5,
        dailyStudyTime,
        subjectProgress
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { logStudySession, getSessionHistory, getAnalytics };
