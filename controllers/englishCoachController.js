// English Coach Controller - Provides English practice and feedback using Google Gemini AI
const { GoogleGenerativeAI } = require('@google/generative-ai');
const EnglishPractice = require('../models/EnglishPractice');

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

// Practice English (speaking/grammar)
const practiceEnglish = async (req, res) => {
  try {
    const { practiceType, userInput } = req.body;
    const userId = req.user._id;

    if (!practiceType || !userInput) {
      return res.status(400).json({ message: 'Please provide practice type and input' });
    }

    // Check subscription for PRO features
    // if (req.user.subscription !== 'PRO') {
    //   return res.status(403).json({ 
    //     message: 'PRO subscription required. Please upgrade to access English Coach.' 
    //   });
    // }

    // CHANGED: Removed PRO subscription check - English Coach is now FREE for all users
    // Previously: PRO subscription was required
    // Now: All users can access English Coach feature

    // CHANGED: Using Google Gemini instead of OpenAI
    // Check if Gemini is configured
    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Generate feedback using Gemini
    let prompt = '';
    if (practiceType === 'SPEAKING') {
      prompt = `You are an expert English teacher and language coach.

Analyze this English speaking practice and provide detailed feedback in the following format:

1. Grammar score (0-100) - Rate the grammar correctness
2. Confidence score (0-100) - Rate the speaking confidence and fluency
3. What was CORRECT - List specific things the user said correctly (grammar, vocabulary, pronunciation)
4. What was WRONG - List specific mistakes (grammatical errors, wrong word usage, pronunciation issues)
5. Detailed feedback - Overall analysis of grammar, pronunciation, and fluency
6. Specific suggestions - Actionable tips for improvement

Format your response clearly with sections for "Correct Points", "Mistakes", and "Suggestions".

User's spoken input: "${userInput}"`;
    } else if (practiceType === 'GRAMMAR') {
      prompt = `You are an expert English teacher and language coach.

Check the grammar in this text and provide:
1. Grammar score (0-100)
2. List of grammar mistakes
3. Corrected version
4. Explanation of corrections

User's text: "${userInput}"`;
    } else {
      prompt = `You are an expert English teacher and language coach.

Provide comprehensive English feedback on this text:
1. Grammar score (0-100)
2. Confidence score (0-100)
3. Overall feedback
4. Suggestions for improvement

User's input: "${userInput}"`;
    }

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const feedbackText = response.text();

    // Parse scores (simplified - in production, use structured output)
    let grammarScore = 80;
    let confidenceScore = 75;
    let suggestions = ['Practice more', 'Focus on grammar rules'];

    // Try to extract scores from response
    try {
      const grammarMatch = feedbackText.match(/grammar.*?(\d+)/i);
      const confidenceMatch = feedbackText.match(/confidence.*?(\d+)/i);
      if (grammarMatch) grammarScore = parseInt(grammarMatch[1]);
      if (confidenceMatch) confidenceScore = parseInt(confidenceMatch[1]);
    } catch (error) {
      console.log('Could not parse scores from OpenAI response');
    }

    // Save practice session
    const practice = new EnglishPractice({
      userId,
      practiceType,
      userInput,
      feedback: feedbackText,
      grammarScore,
      confidenceScore,
      suggestions
    });

    await practice.save();

    res.json({
      message: 'English practice completed',
      practice: {
        id: practice._id,
        practiceType,
        userInput,
        feedback: feedbackText,
        grammarScore,
        confidenceScore,
        suggestions,
        createdAt: practice.createdAt
      }
    });
  } catch (error) {
    console.error('Gemini API Error:', error);
    // FIXED: Better error handling with more details for Gemini
    let errorMessage = 'Failed to analyze English practice';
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
      errorMessage = error.message || 'Failed to analyze English practice. Please try again.';
    }
    
    res.status(statusCode).json({ 
      message: errorMessage,
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get user's practice history
const getPracticeHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const practices = await EnglishPractice.find({ userId }).sort({ createdAt: -1 });
    res.json(practices);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  practiceEnglish,
  getPracticeHistory
};

