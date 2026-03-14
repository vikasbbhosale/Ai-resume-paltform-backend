// Admin Controller - Handles admin-only operations
const User = require('../models/User');
const ResumeReport = require('../models/ResumeReport');
const EnglishPractice = require('../models/EnglishPractice');
const CareerRoadmap = require('../models/CareerRoadmap');

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'USER' });
    const totalResumes = await ResumeReport.countDocuments();
    const totalEnglishPractices = await EnglishPractice.countDocuments();
    const totalRoadmaps = await CareerRoadmap.countDocuments();
    const proUsers = await User.countDocuments({ subscription: 'PRO' });
    const blockedUsers = await User.countDocuments({ isBlocked: true });

    res.json({
      totalUsers,
      totalResumes,
      totalEnglishPractices,
      totalRoadmaps,
      proUsers,
      blockedUsers
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'USER' })
      .select('-password')
      .sort({ createdAt: -1 });
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Block/Unblock user
const toggleUserBlock = async (req, res) => {
  try {
    const { userId } = req.params;
    const { action } = req.body; // 'block' or 'unblock'

    if (!['block', 'unblock'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action. Use "block" or "unblock"' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'ADMIN') {
      return res.status(403).json({ message: 'Cannot block admin users' });
    }

    user.isBlocked = action === 'block';
    await user.save();

    res.json({
      message: `User ${action === 'block' ? 'blocked' : 'unblocked'} successfully`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isBlocked: user.isBlocked
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'ADMIN') {
      return res.status(403).json({ message: 'Cannot delete admin users' });
    }

    // Delete related data
    await ResumeReport.deleteMany({ userId });
    await EnglishPractice.deleteMany({ userId });
    await CareerRoadmap.deleteMany({ userId });

    // Delete user
    await User.findByIdAndDelete(userId);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  toggleUserBlock,
  deleteUser
};

