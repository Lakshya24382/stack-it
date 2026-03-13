const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const questionController = require('../controllers/questionController');

const router = express.Router();

router.post(
  '/',
  authMiddleware,
  questionController.createQuestionMiddleware,
  questionController.createQuestion,
);

router.get('/', questionController.getQuestions);
router.get('/:id', questionController.getQuestionById);

router.delete('/:id', authMiddleware, questionController.deleteQuestion);

router.get('/tags/all', questionController.getTags);

module.exports = router;

