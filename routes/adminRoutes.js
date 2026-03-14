// Admin Routes - Protected with admin middleware
const express = require('express');
const router = express.Router();
const { getDashboardStats, getAllUsers, toggleUserBlock, deleteUser } = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// All routes require authentication AND admin role
router.get('/stats', authMiddleware, adminMiddleware, getDashboardStats);
router.get('/users', authMiddleware, adminMiddleware, getAllUsers);
router.put('/users/:userId/block', authMiddleware, adminMiddleware, toggleUserBlock);
router.delete('/users/:userId', authMiddleware, adminMiddleware, deleteUser);

module.exports = router;

