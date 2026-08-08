const express = require('express');
const router = express.Router();
const { getAIRecommendations } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/recommendations', getAIRecommendations);

module.exports = router;
