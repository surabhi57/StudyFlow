const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address'
      ]
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
      select: false
    },
    availableHoursPerDay: {
      type: Number,
      default: 4,
      min: [0.5, 'Available study hours must be at least 30 minutes (0.5 hrs)'],
      max: [16, 'Available study hours cannot exceed 16 hours per day']
    },
    streak: {
      type: Number,
      default: 0
    },
    lastStudyDate: {
      type: String, // YYYY-MM-DD
      default: null
    },
    totalStudyMinutes: {
      type: Number,
      default: 0
    },
    preferredPomodoroLength: {
      type: Number,
      default: 25 // minutes
    },
    preferredShortBreak: {
      type: Number,
      default: 5
    },
    preferredLongBreak: {
      type: Number,
      default: 15
    }
  },
  {
    timestamps: true
  }
);

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
