// Resume Routes
const express = require('express');
const router = express.Router();
const { analyzeResume, getReports } = require('../controllers/resumeController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes require authentication
router.post('/analyze', authMiddleware, analyzeResume);
router.get('/reports', authMiddleware, getReports);

module.exports = router;

