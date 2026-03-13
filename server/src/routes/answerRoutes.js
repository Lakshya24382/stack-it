const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const answerController = require('../controllers/answerController');

const router = express.Router();

router.post(
  '/:questionId',
  authMiddleware,
  answerController.createAnswerMiddleware,
  answerController.createAnswer,
);

router.get('/:questionId', answerController.getAnswersByQuestion);

router.patch('/:id/accept', authMiddleware, answerController.acceptAnswer);

module.exports = router;

