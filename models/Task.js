const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    topic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: true
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true
    },
    date: {
      type: String, // Format: YYYY-MM-DD
      required: true
    },
    allocatedMinutes: {
      type: Number,
      required: true,
      min: 15
    },
    completedMinutes: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'missed'],
      default: 'pending'
    },
    priorityAtScheduleTime: {
      type: Number,
      default: 0
    },
    isRescheduled: {
      type: Boolean,
      default: false
    },
    originalDate: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Task', TaskSchema);
