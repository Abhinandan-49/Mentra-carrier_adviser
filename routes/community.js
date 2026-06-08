const express = require('express');
const router = express.Router();
const communityController = require('../controllers/communityController');

// @route   GET api/community
// @desc    Get all community posts
// @access  Public
router.get('/', communityController.getPosts);

// @route   POST api/community
// @desc    Create a new post
// @access  Public (Can pass user ID if authenticated)
router.post('/', communityController.createPost);

// @route   POST api/community/:postId/comment
// @desc    Add comment to a post
// @access  Public (Can pass user ID if authenticated)
router.post('/:postId/comment', communityController.addComment);

module.exports = router;
