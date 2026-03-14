// CareerRoadmap Model - Stores AI-generated career roadmaps
const mongoose = require('mongoose');

const careerRoadmapSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  careerGoal: {
    type: String,
    required: true
  },
  currentLevel: {
    type: String,
    required: true
  },
  roadmap: {
    type: String,
    required: true
  },
  milestones: [{
    title: String,
    description: String,
    timeline: String
  }],
  skills: [String],
  resources: [String],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('CareerRoadmap', careerRoadmapSchema);

