const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');

// @route   POST api/chatbot
// @desc    Ask AI Advisor (Gemini)
// @access  Public
router.post('/', chatbotController.askChatbot);

module.exports = router;
