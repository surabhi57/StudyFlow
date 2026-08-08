const express = require('express');
const router = express.Router();
const {
  getTopics,
  getTopPriorityTopics,
  createTopic,
  updateTopic,
  toggleSubtopic,
  deleteTopic
} = require('../controllers/topicController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/priority', getTopPriorityTopics);

router.route('/')
  .get(getTopics)
  .post(createTopic);

router.route('/:id')
  .put(updateTopic)
  .delete(deleteTopic);

router.patch('/:id/subtopics/:subtopicId', toggleSubtopic);

module.exports = router;
