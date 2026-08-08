const mongoose = require('mongoose');

const SubtopicSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  completed: {
    type: Boolean,
    default: false
  }
});

const TopicSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Please associate topic with a subject']
    },
    title: {
      type: String,
      required: [true, 'Please provide topic title'],
      trim: true
    },
    difficulty: {
      type: Number,
      required: [true, 'Please set topic difficulty (1 to 5)'],
      min: 1,
      max: 5,
      default: 3
    },
    estimatedMinutes: {
      type: Number,
      required: [true, 'Please set estimated study time in minutes'],
      min: 15,
      default: 60
    },
    completedMinutes: {
      type: Number,
      default: 0,
      min: 0
    },
    status: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Mastered'],
      default: 'Not Started'
    },
    subtopics: [SubtopicSchema],
    priorityScore: {
      type: Number,
      default: 0
    },
    overdueCount: {
      type: Number,
      default: 0
    },
    lastStudiedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Virtual property to calculate progress percentage
TopicSchema.virtual('progressPercentage').get(function () {
  if (this.status === 'Mastered') return 100;
  if (!this.estimatedMinutes || this.estimatedMinutes === 0) return 0;
  const percentage = Math.min(100, Math.round((this.completedMinutes / this.estimatedMinutes) * 100));
  return percentage;
});

TopicSchema.set('toJSON', { virtuals: true });
TopicSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Topic', TopicSchema);
