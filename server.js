const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const cron = require('node-cron');
const path = require('path');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

// Connect to MongoDB database
connectDB();

const app = express();

// Body parser & CORS middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files from 'public' directory
const publicPath = path.resolve(__dirname, 'public');
app.use(express.static(publicPath));

// Health check / API Welcome endpoint
app.get('/api', (req, res) => {
  res.json({
    success: true,
    name: 'StudyFlow Adaptive Study Planner API',
    version: '1.0.0',
    status: 'Operational',
    endpoints: [
      '/api/auth',
      '/api/subjects',
      '/api/exams',
      '/api/topics',
      '/api/schedules',
      '/api/sessions',
      '/api/ai'
    ]
  });
});

// Mount API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/subjects', require('./routes/subjectRoutes'));
app.use('/api/exams', require('./routes/examRoutes'));
app.use('/api/topics', require('./routes/topicRoutes'));
app.use('/api/schedules', require('./routes/scheduleRoutes'));
app.use('/api/sessions', require('./routes/sessionRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));

// Serve index.html for root and all non-API client routes (SPA Fallback)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, error: `API route ${req.path} not found` });
  }
  res.sendFile(path.resolve(publicPath, 'index.html'));
});

// Global Centralized Error Handler Middleware
app.use(errorHandler);

// Schedule daily automated cron task at 00:00 (Midnight)
cron.schedule('0 0 * * *', async () => {
  console.log('[StudyFlow Cron]: Running midnight task rescheduling & priority recalculations...');
  try {
    const User = require('./models/User');
    const { rescheduleMissedTasks } = require('./utils/scheduleGenerator');
    const users = await User.find().select('_id');
    for (const u of users) {
      await rescheduleMissedTasks(u._id);
    }
    console.log('[StudyFlow Cron]: Daily priority recalculation completed successfully.');
  } catch (err) {
    console.error('[StudyFlow Cron Error]:', err.message);
  }
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` 🚀 StudyFlow Full-Stack Web Application Running!`);
  console.log(` 👉 Open Web App in Browser: http://localhost:${PORT}`);
  console.log(` 📌 API Health Base URL:     http://localhost:${PORT}/api`);
  console.log(`====================================================`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error(`[Unhandled Promise Rejection Error]: ${err.message}`);
});

module.exports = app;
