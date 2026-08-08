const mongoose = require('mongoose');

const StudySessionSchema = new mongoose.Schema(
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
    durationMinutes: {
      type: Number,
      required: [true, 'Please specify study duration in minutes'],
      min: 1
    },
    sessionType: {
      type: String,
      enum: ['pomodoro', 'custom'],
      default: 'pomodoro'
    },
    completedAt: {
      type: Date,
      default: Date.now
    },
    dateString: {
      type: String, // Format: YYYY-MM-DD for fast aggregation
      required: true
    },
    notes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('StudySession', StudySessionSchema);
