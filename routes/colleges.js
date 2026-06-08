const express = require('express');
const router = express.Router();
const collegeController = require('../controllers/collegeController');

// @route   GET api/colleges
// @desc    Get all colleges or search/filter
// @access  Public
router.get('/', collegeController.getColleges);

// @route   POST api/colleges
// @desc    Create a new college
// @access  Public (Can be protected in production)
router.post('/', collegeController.createCollege);

module.exports = router;
