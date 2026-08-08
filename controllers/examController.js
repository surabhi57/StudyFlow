const mongoose = require('mongoose');
const Exam = require('../models/Exam');
const Subject = require('../models/Subject');
const { recalculateUserTopicPriorities } = require('../utils/priorityAlgorithm');
const { inMemoryStore } = require('../utils/inMemoryStore');

const getExams = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const exams = await Exam.find({ user: req.user._id })
        .populate('subject', 'name code color')
        .sort({ examDate: 1 });

      const now = new Date();
      now.setHours(0, 0, 0, 0);

      const examsWithCountdown = exams.map((exam) => {
        const examDate = new Date(exam.examDate);
        examDate.setHours(0, 0, 0, 0);
        const diffDays = Math.ceil((examDate - now) / (1000 * 60 * 60 * 24));
        return { ...exam.toObject(), daysRemaining: diffDays, isUrgent: diffDays >= 0 && diffDays <= 7 };
      });

      return res.json({ success: true, count: examsWithCountdown.length, exams: examsWithCountdown });
    }

    res.json({ success: true, count: inMemoryStore.exams.length, exams: inMemoryStore.exams });
  } catch (error) {
    next(error);
  }
};

const createExam = async (req, res, next) => {
  try {
    const { subjectId, title, examDate, weight } = req.body;
    if (!subjectId || !title || !examDate) {
      return res.status(400).json({ success: false, error: 'Please provide subjectId, title, and examDate' });
    }

    if (mongoose.connection.readyState === 1) {
      const exam = await Exam.create({
        user: req.user._id,
        subject: subjectId,
        title,
        examDate,
        weight: weight || 3
      });
      await recalculateUserTopicPriorities(req.user._id);
      const populated = await Exam.findById(exam._id).populate('subject', 'name code color');
      return res.status(201).json({ success: true, exam: populated });
    }

    const diffDays = Math.ceil((new Date(examDate) - new Date()) / (1000 * 60 * 60 * 24));
    const newExam = {
      _id: `exam_${Date.now()}`,
      user: req.user._id,
      subject: inMemoryStore.subjects.find(s => s._id === subjectId) || { name: 'General', color: '#6366f1' },
      title,
      examDate,
      weight: Number(weight) || 4,
      daysRemaining: Math.max(0, diffDays),
      isUrgent: diffDays >= 0 && diffDays <= 7
    };

    inMemoryStore.exams.push(newExam);
    res.status(201).json({ success: true, exam: newExam });
  } catch (error) {
    next(error);
  }
};

const updateExam = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const exam = await Exam.findByIdAndUpdate(req.params.id, req.body, { new: true });
      return res.json({ success: true, exam });
    }
    const exam = inMemoryStore.exams.find(e => e._id === req.params.id);
    if (exam) Object.assign(exam, req.body);
    res.json({ success: true, exam });
  } catch (error) {
    next(error);
  }
};

const deleteExam = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      await Exam.findByIdAndDelete(req.params.id);
      return res.json({ success: true, message: 'Exam deleted' });
    }
    inMemoryStore.exams = inMemoryStore.exams.filter(e => e._id !== req.params.id);
    res.json({ success: true, message: 'Exam deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getExams, createExam, updateExam, deleteExam };
