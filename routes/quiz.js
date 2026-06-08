const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');

// @route   POST api/quiz
// @desc    Submit quiz answers and evaluate career paths
// @access  Public
router.post('/', quizController.submitQuiz);

module.exports = router;
