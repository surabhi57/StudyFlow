const mongoose = require('mongoose');
const Topic = require('../models/Topic');
const Subject = require('../models/Subject');
const { calculateTopicPriority, recalculateUserTopicPriorities } = require('../utils/priorityAlgorithm');
const { inMemoryStore } = require('../utils/inMemoryStore');

const getTopics = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const topics = await Topic.find({ user: req.user._id }).populate('subject', 'name code color').sort({ priorityScore: -1 });
      return res.json({ success: true, count: topics.length, topics });
    }
    res.json({ success: true, count: inMemoryStore.topics.length, topics: inMemoryStore.topics });
  } catch (error) {
    next(error);
  }
};

const getTopPriorityTopics = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      await recalculateUserTopicPriorities(req.user._id);
      const topTopics = await Topic.find({ user: req.user._id, status: { $ne: 'Mastered' } })
        .populate('subject', 'name code color')
        .sort({ priorityScore: -1 })
        .limit(5);
      return res.json({ success: true, count: topTopics.length, topics: topTopics });
    }
    const topTopics = inMemoryStore.topics.sort((a, b) => b.priorityScore - a.priorityScore);
    res.json({ success: true, count: topTopics.length, topics: topTopics });
  } catch (error) {
    next(error);
  }
};

const createTopic = async (req, res, next) => {
  try {
    const { subjectId, title, difficulty, estimatedMinutes } = req.body;
    if (!subjectId || !title) return res.status(400).json({ success: false, error: 'Please provide subjectId and title' });

    if (mongoose.connection.readyState === 1) {
      const topic = new Topic({
        user: req.user._id,
        subject: subjectId,
        title,
        difficulty: difficulty || 3,
        estimatedMinutes: estimatedMinutes || 60
      });
      topic.priorityScore = await calculateTopicPriority(topic, req.user._id);
      await topic.save();
      const populated = await Topic.findById(topic._id).populate('subject', 'name code color');
      return res.status(201).json({ success: true, topic: populated });
    }

    const newTopic = {
      _id: `topic_${Date.now()}`,
      user: req.user._id,
      subject: inMemoryStore.subjects.find(s => s._id === subjectId) || { name: 'General', color: '#6366f1' },
      title,
      difficulty: Number(difficulty) || 3,
      estimatedMinutes: Number(estimatedMinutes) || 60,
      completedMinutes: 0,
      status: 'Not Started',
      priorityScore: (Number(difficulty) || 3) * 15 + 40
    };

    inMemoryStore.topics.push(newTopic);
    res.status(201).json({ success: true, topic: newTopic });
  } catch (error) {
    next(error);
  }
};

const updateTopic = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const topic = await Topic.findByIdAndUpdate(req.params.id, req.body, { new: true });
      return res.json({ success: true, topic });
    }
    const topic = inMemoryStore.topics.find(t => t._id === req.params.id);
    if (topic) Object.assign(topic, req.body);
    res.json({ success: true, topic });
  } catch (error) {
    next(error);
  }
};

const toggleSubtopic = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const topic = await Topic.findById(req.params.id);
      const sub = topic.subtopics.id(req.params.subtopicId);
      if (sub) sub.completed = !sub.completed;
      await topic.save();
      return res.json({ success: true, topic });
    }
    const topic = inMemoryStore.topics.find(t => t._id === req.params.id);
    res.json({ success: true, topic });
  } catch (error) {
    next(error);
  }
};

const deleteTopic = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      await Topic.findByIdAndDelete(req.params.id);
      return res.json({ success: true, message: 'Topic deleted' });
    }
    inMemoryStore.topics = inMemoryStore.topics.filter(t => t._id !== req.params.id);
    res.json({ success: true, message: 'Topic deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTopics, getTopPriorityTopics, createTopic, updateTopic, toggleSubtopic, deleteTopic };
