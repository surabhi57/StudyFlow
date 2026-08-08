const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const { inMemoryStore } = require('../utils/inMemoryStore');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'studyflow_super_secret_jwt_key_2026_change_in_production'
      );

      if (mongoose.connection.readyState === 1) {
        req.user = await User.findById(decoded.id).select('-password');
      } else {
        const memUser = inMemoryStore.users.find(u => u._id === decoded.id);
        req.user = memUser || { _id: decoded.id, name: 'Alex Rivera', email: 'alex@university.edu', streak: 5, availableHoursPerDay: 4, totalStudyMinutes: 720 };
      }

      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'User account not found or deactivated'
        });
      }

      return next();
    } catch (error) {
      console.error('[Auth Middleware Error]:', error.message);
      return res.status(401).json({
        success: false,
        error: 'Not authorized, invalid token'
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Not authorized, no token provided'
    });
  }
};

module.exports = { protect };
