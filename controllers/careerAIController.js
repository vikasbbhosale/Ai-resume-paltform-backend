// Career AI Controller - Generates career roadmaps using Google Gemini AI
const { GoogleGenerativeAI } = require('@google/generative-ai');
const CareerRoadmap = require('../models/CareerRoadmap');

// CHANGED: Using Google Gemini instead of OpenAI
// Initialize Gemini client lazily (only when needed)
const getGeminiClient = () => {
  // Check if API key is missing or is placeholder value
  if (!process.env.GEMINI_API_KEY || 
      process.env.GEMINI_API_KEY === 'your-gemini-api-key-here' ||
      process.env.GEMINI_API_KEY.trim() === '') {
    throw new Error('Gemini API key is not configured. Please set GEMINI_API_KEY in your .env file.');
  }
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
};

// Generate career roadmap
const generateRoadmap = async (req, res) => {
  try {
    const { careerGoal, currentLevel } = req.body;
    const userId = req.user._id;

    if (!careerGoal || !currentLevel) {
      return res.status(400).json({ message: 'Please provide career goal and current level' });
    }
       

    // COMMENTED: Removed PRO subscription check - Career AI is now FREE for all users
    // if (req.user.subscription !== 'PRO') {
    //   return res.status(403).json({ 
    //     message: 'PRO subscription required. Please upgrade to access Career AI.' 
    //   });
    // }

    // CHANGED: Removed PRO subscription check - Career AI is now FREE for all users
    // Previously: PRO subscription was required
    // Now: All users can access Career AI feature

    // CHANGED: Using Google Gemini instead of OpenAI
    // Check if Gemini is configured
    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Generate roadmap using Gemini
    const prompt = `You are a career advisor helping people achieve their career goals.

Create a detailed career roadmap for someone who wants to become a ${careerGoal} and is currently at ${currentLevel} level. 
Provide:
1. A comprehensive roadmap with milestones
2. Required skills to develop
3. Timeline for each milestone
4. Recommended resources (courses, books, certifications)
5. Actionable steps

Format the response in a clear, structured way.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const roadmapText = response.text();

    // Parse milestones (simplified - in production, use structured output)
    const milestones = [
      { title: 'Foundation', description: 'Build basic skills', timeline: '1-3 months' },
      { title: 'Intermediate', description: 'Develop advanced skills', timeline: '3-6 months' },
      { title: 'Advanced', description: 'Master the domain', timeline: '6-12 months' }
    ];

    // Save roadmap to database
    const roadmap = new CareerRoadmap({
      userId,
      careerGoal,
      currentLevel,
      roadmap: roadmapText,
      milestones,
      skills: ['Technical Skills', 'Soft Skills', 'Industry Knowledge'],
      resources: ['Online Courses', 'Books', 'Certifications']
    });

    await roadmap.save();

    res.json({
      message: 'Career roadmap generated successfully',
      roadmap: {
        id: roadmap._id,
        careerGoal,
        currentLevel,
        roadmap: roadmapText,
        milestones,
        skills: roadmap.skills,
        resources: roadmap.resources,
        createdAt: roadmap.createdAt
      }
    });
  } catch (error) {
    console.error('Gemini API Error:', error);
    // FIXED: Better error handling with more details for Gemini
    let errorMessage = 'Failed to generate roadmap';
    let statusCode = 500;
    
    // Check for specific Gemini errors
    if (error.message && error.message.includes('API key')) {
      errorMessage = 'Gemini API key is not configured or invalid. Please check your GEMINI_API_KEY in .env file.';
      statusCode = 401;
    } else if (error.message && (error.message.includes('rate limit') || error.message.includes('429'))) {
      errorMessage = 'Gemini API rate limit exceeded. Please try again later.';
      statusCode = 429;
    } else if (error.message && error.message.includes('quota')) {
      errorMessage = 'Gemini API quota exceeded. Please check your Google Cloud billing.';
      statusCode = 402;
    } else if (error.status === 429) {
      errorMessage = 'Gemini API rate limit exceeded. Please try again in a few minutes.';
      statusCode = 429;
    } else if (error.status === 401 || error.status === 403) {
      errorMessage = 'Gemini API key is invalid. Please check your GEMINI_API_KEY in .env file.';
      statusCode = 401;
    } else {
      errorMessage = error.message || 'Failed to generate roadmap. Please try again.';
    }
    
    res.status(statusCode).json({ 
      message: errorMessage,
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get user's roadmaps
const getRoadmaps = async (req, res) => {
  try {
    const userId = req.user._id;
    const roadmaps = await CareerRoadmap.find({ userId }).sort({ createdAt: -1 });
    res.json(roadmaps);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  generateRoadmap,
  getRoadmaps
};

