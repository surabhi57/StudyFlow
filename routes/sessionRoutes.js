const express = require('express');
const router = express.Router();
const {
  logStudySession,
  getSessionHistory,
  getAnalytics
} = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', logStudySession);
router.get('/history', getSessionHistory);
router.get('/analytics', getAnalytics);

module.exports = router;
