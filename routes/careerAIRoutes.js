// Career AI Routes
const express = require('express');
const router = express.Router();
const { generateRoadmap, getRoadmaps } = require('../controllers/careerAIController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes require authentication
router.post('/generate', authMiddleware, generateRoadmap);
router.get('/roadmaps', authMiddleware, getRoadmaps);

module.exports = router;

