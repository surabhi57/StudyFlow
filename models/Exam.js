const mongoose = require('mongoose');

const ExamSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Please associate exam with a subject']
    },
    title: {
      type: String,
      required: [true, 'Please provide exam title'],
      trim: true
    },
    examDate: {
      type: Date,
      required: [true, 'Please specify exam date']
    },
    weight: {
      type: Number,
      default: 3, // Weight scale 1 (Minor Quiz) to 5 (Final Exam / Major)
      min: 1,
      max: 5
    },
    topics: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Topic'
      }
    ],
    targetScore: {
      type: Number,
      default: 90
    },
    isCompleted: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Exam', ExamSchema);
