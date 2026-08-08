const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { inMemoryStore } = require('../utils/inMemoryStore');

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'studyflow_super_secret_jwt_key_2026_change_in_production',
    { expiresIn: process.env.JWT_EXPIRE || '30d' }
  );
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, availableHoursPerDay } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Please provide name, email, and password' });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check if Mongoose is connected to MongoDB
    if (mongoose.connection.readyState === 1) {
      const userExists = await User.findOne({ email: cleanEmail });
      if (userExists) {
        return res.status(400).json({ success: false, error: 'User with this email already exists' });
      }

      const user = await User.create({
        name,
        email: cleanEmail,
        password,
        availableHoursPerDay: availableHoursPerDay || 4
      });

      const token = generateToken(user._id);

      return res.status(201).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          availableHoursPerDay: user.availableHoursPerDay,
          streak: user.streak,
          totalStudyMinutes: user.totalStudyMinutes
        }
      });
    }

    // In-Memory Fallback
    const existing = inMemoryStore.users.find(u => u.email === cleanEmail);
    if (existing) {
      return res.status(400).json({ success: false, error: 'User with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      _id: `user_${Date.now()}`,
      name,
      email: cleanEmail,
      password: hashedPassword,
      availableHoursPerDay: availableHoursPerDay || 4,
      streak: 1,
      lastStudyDate: new Date().toISOString().split('T')[0],
      totalStudyMinutes: 0
    };

    inMemoryStore.users.push(newUser);
    const token = generateToken(newUser._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        availableHoursPerDay: newUser.availableHoursPerDay,
        streak: newUser.streak,
        totalStudyMinutes: newUser.totalStudyMinutes
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Please provide email and password' });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check if Mongoose is connected to MongoDB
    if (mongoose.connection.readyState === 1) {
      const user = await User.findOne({ email: cleanEmail }).select('+password');

      if (!user || !(await user.matchPassword(password))) {
        return res.status(401).json({ success: false, error: 'Invalid email or password' });
      }

      const token = generateToken(user._id);

      return res.json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          availableHoursPerDay: user.availableHoursPerDay,
          streak: user.streak,
          totalStudyMinutes: user.totalStudyMinutes,
          preferredPomodoroLength: user.preferredPomodoroLength
        }
      });
    }

    // In-Memory Fallback
    const memUser = inMemoryStore.users.find(u => u.email === cleanEmail);
    if (!memUser) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, memUser.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    const token = generateToken(memUser._id);

    res.json({
      success: true,
      token,
      user: {
        id: memUser._id,
        name: memUser.name,
        email: memUser.email,
        availableHoursPerDay: memUser.availableHoursPerDay,
        streak: memUser.streak,
        totalStudyMinutes: memUser.totalStudyMinutes,
        preferredPomodoroLength: memUser.preferredPomodoroLength || 25
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const user = await User.findById(req.user._id);
      return res.json({ success: true, user });
    }

    const user = inMemoryStore.users.find(u => u._id === req.user._id) || req.user;
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user preferences & available study hours
// @route   PUT /api/auth/preferences
// @access  Private
const updatePreferences = async (req, res, next) => {
  try {
    const { availableHoursPerDay, preferredPomodoroLength } = req.body;

    if (mongoose.connection.readyState === 1) {
      const user = await User.findById(req.user._id);
      if (availableHoursPerDay !== undefined) user.availableHoursPerDay = availableHoursPerDay;
      if (preferredPomodoroLength !== undefined) user.preferredPomodoroLength = preferredPomodoroLength;
      await user.save();
      return res.json({ success: true, message: 'Preferences updated successfully', user });
    }

    const user = inMemoryStore.users.find(u => u._id === req.user._id);
    if (user) {
      if (availableHoursPerDay !== undefined) user.availableHoursPerDay = availableHoursPerDay;
      if (preferredPomodoroLength !== undefined) user.preferredPomodoroLength = preferredPomodoroLength;
    }

    res.json({ success: true, message: 'Preferences updated successfully', user });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updatePreferences
};
