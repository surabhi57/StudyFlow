const mongoose = require('mongoose');

const SubjectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: [true, 'Please provide subject name'],
      trim: true
    },
    code: {
      type: String,
      trim: true,
      uppercase: true,
      default: ''
    },
    color: {
      type: String,
      default: '#6366f1' // Hex color code for UI cards/charts
    },
    description: {
      type: String,
      default: ''
    },
    targetCompletionDate: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Subject', SubjectSchema);
