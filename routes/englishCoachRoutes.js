// English Coach Routes
const express = require('express');
const router = express.Router();
const { practiceEnglish, getPracticeHistory } = require('../controllers/englishCoachController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes require authentication
router.post('/practice', authMiddleware, practiceEnglish);
router.get('/history', authMiddleware, getPracticeHistory);

module.exports = router;

