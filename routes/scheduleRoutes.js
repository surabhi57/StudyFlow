const express = require('express');
const router = express.Router();
const {
  getTodaySchedule,
  generateSchedule,
  updateTaskStatus,
  triggerReschedule
} = require('../controllers/scheduleController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/today', getTodaySchedule);
router.post('/generate', generateSchedule);
router.post('/reschedule', triggerReschedule);
router.patch('/tasks/:id/status', updateTaskStatus);

module.exports = router;
