const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const voteController = require('../controllers/voteController');

const router = express.Router();

router.post('/', authMiddleware, voteController.castVote);

module.exports = router;

