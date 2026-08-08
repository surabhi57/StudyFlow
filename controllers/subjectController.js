const mongoose = require('mongoose');
const Subject = require('../models/Subject');
const Topic = require('../models/Topic');
const Exam = require('../models/Exam');
const { inMemoryStore } = require('../utils/inMemoryStore');

// @desc    Get all subjects for logged-in user
// @route   GET /api/subjects
// @access  Private
const getSubjects = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const subjects = await Subject.find({ user: req.user._id }).sort({ createdAt: -1 });

      const subjectsWithStats = await Promise.all(
        subjects.map(async (subj) => {
          const totalTopics = await Topic.countDocuments({ subject: subj._id });
          const masteredTopics = await Topic.countDocuments({ subject: subj._id, status: 'Mastered' });
          const topics = await Topic.find({ subject: subj._id });

          const totalEstMinutes = topics.reduce((acc, t) => acc + (t.estimatedMinutes || 0), 0);
          const totalCompMinutes = topics.reduce((acc, t) => acc + (t.completedMinutes || 0), 0);
          const progressPercentage = totalEstMinutes > 0 ? Math.min(100, Math.round((totalCompMinutes / totalEstMinutes) * 100)) : 0;

          return {
            ...subj.toObject(),
            totalTopics,
            masteredTopics,
            progressPercentage
          };
        })
      );

      return res.json({ success: true, count: subjectsWithStats.length, subjects: subjectsWithStats });
    }

    // In-memory fallback
    const subjects = inMemoryStore.subjects.map(s => ({
      ...s,
      totalTopics: inMemoryStore.topics.filter(t => (t.subject?._id || t.subject) === s._id).length,
      progressPercentage: 45
    }));

    res.json({ success: true, count: subjects.length, subjects });
  } catch (error) {
    next(error);
  }
};

const getSubjectById = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
      if (!subject) return res.status(404).json({ success: false, error: 'Subject not found' });
      const topics = await Topic.find({ subject: subject._id });
      return res.json({ success: true, subject, topics });
    }

    const subject = inMemoryStore.subjects.find(s => s._id === req.params.id) || inMemoryStore.subjects[0];
    const topics = inMemoryStore.topics;
    res.json({ success: true, subject, topics });
  } catch (error) {
    next(error);
  }
};

const createSubject = async (req, res, next) => {
  try {
    const { name, code, color, description } = req.body;
    if (!name) return res.status(400).json({ success: false, error: 'Please provide subject name' });

    if (mongoose.connection.readyState === 1) {
      const subject = await Subject.create({
        user: req.user._id,
        name,
        code: code || '',
        color: color || '#6366f1',
        description: description || ''
      });
      return res.status(201).json({ success: true, subject });
    }

    const newSubj = {
      _id: `subj_${Date.now()}`,
      user: req.user._id,
      name,
      code: code || '',
      color: color || '#6366f1',
      description: description || '',
      progressPercentage: 0
    };
    inMemoryStore.subjects.push(newSubj);
    res.status(201).json({ success: true, subject: newSubj });
  } catch (error) {
    next(error);
  }
};

const updateSubject = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true });
      return res.json({ success: true, subject });
    }
    const subject = inMemoryStore.subjects.find(s => s._id === req.params.id);
    if (subject) Object.assign(subject, req.body);
    res.json({ success: true, subject });
  } catch (error) {
    next(error);
  }
};

const deleteSubject = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      await Subject.findByIdAndDelete(req.params.id);
      return res.json({ success: true, message: 'Subject deleted' });
    }
    inMemoryStore.subjects = inMemoryStore.subjects.filter(s => s._id !== req.params.id);
    res.json({ success: true, message: 'Subject deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSubjects, getSubjectById, createSubject, updateSubject, deleteSubject };
