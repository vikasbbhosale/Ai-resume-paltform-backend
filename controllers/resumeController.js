// Resume Controller - Analyzes resumes using Google Gemini AI and calculates ATS score
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const ResumeReport = require('../models/ResumeReport');
const extractText = require('../utils/extractText');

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

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'resume-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'));
    }
  }
}).single('resume');

// Upload and analyze resume
const analyzeResume = async (req, res) => {
  try {
    upload(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ message: err.message });
      }

      if (!req.file) {
        return res.status(400).json({ message: 'Please upload a resume file' });
      }

      const userId = req.user._id;
      const filePath = req.file.path;
      const fileName = req.file.originalname;

      try {
        // Extract text from resume
        const resumeText = await extractText(filePath);

        // CHANGED: Using Google Gemini instead of OpenAI
        // Check if Gemini is configured
        const genAI = getGeminiClient();
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        // Analyze resume using Gemini
        const prompt = `Analyze this resume and provide:
        1. ATS (Applicant Tracking System) score out of 100
        2. Detailed feedback on strengths
        3. Areas for improvement
        4. Specific suggestions to improve ATS score
        
        Resume content:
        ${resumeText}
        
        Provide the response in JSON format with: atsScore (number), strengths (array), improvements (array), feedback (string).`;

        // FIXED: Added try-catch for Gemini API call to prevent server crash
        let result;
        try {
          result = await model.generateContent(prompt);
          const response = await result.response;
          var analysisText = response.text();
        } catch (geminiError) {
          // Handle Gemini-specific errors without crashing
          console.error('Gemini API Error:', geminiError);
          
          // Clean up uploaded file
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
          
          let errorMessage = 'Failed to analyze resume';
          let statusCode = 500;
          
          // Handle Gemini API errors
          if (geminiError.message && geminiError.message.includes('API key')) {
            errorMessage = 'Gemini API key is invalid. Please check your GEMINI_API_KEY in .env file.';
            statusCode = 401;
          } else if (geminiError.message && geminiError.message.includes('quota')) {
            errorMessage = 'Gemini API quota exceeded. Please check your Google Cloud billing.';
            statusCode = 402;
          } else if (geminiError.status === 429) {
            errorMessage = 'Gemini API rate limit exceeded. Please try again in a few minutes.';
            statusCode = 429;
          } else {
            errorMessage = geminiError.message || 'Failed to analyze resume. Please try again.';
          }
          
          return res.status(statusCode).json({ 
            message: errorMessage,
            error: process.env.NODE_ENV === 'development' ? geminiError.message : undefined
          });
        }
        
        // Parse response (simplified - in production, use structured output)
        let atsScore = 75; // Default score
        let strengths = ['Good structure', 'Relevant experience'];
        let improvements = ['Add more keywords', 'Improve formatting'];
        let feedback = analysisText;

        // Try to extract JSON from response
        try {
          const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            atsScore = parsed.atsScore || atsScore;
            strengths = parsed.strengths || strengths;
            improvements = parsed.improvements || improvements;
            feedback = parsed.feedback || feedback;
          }
        } catch (parseError) {
          // Use default values if parsing fails
          console.log('Could not parse JSON from OpenAI response');
        }

        // Save report to database
        const report = new ResumeReport({
          userId,
          fileName,
          filePath,
          atsScore,
          feedback,
          strengths,
          improvements
        });

        await report.save();

        res.json({
          message: 'Resume analyzed successfully',
          report: {
            id: report._id,
            fileName,
            atsScore,
            feedback,
            strengths,
            improvements,
            createdAt: report.createdAt
          }
        });
      } catch (error) {
        // Clean up uploaded file on error
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
        
        // FIXED: Don't throw error - return proper error response to prevent server crash
        console.error('Resume analysis error:', error);
        
        let errorMessage = 'Failed to analyze resume';
        let statusCode = 500;
        
        // Handle OpenAI quota errors
        if (error.status === 429 || error.code === 'insufficient_quota' || 
            (error.message && error.message.includes('quota'))) {
          errorMessage = 'OpenAI API quota exceeded. Please add credits to your OpenAI account at https://platform.openai.com/account/billing';
          statusCode = 402;
        } else if (error.status === 429) {
          errorMessage = 'OpenAI API rate limit exceeded. Please try again in a few minutes.';
          statusCode = 429;
        } else {
          errorMessage = error.message || 'Failed to analyze resume. Please try again.';
        }
        
        return res.status(statusCode).json({ 
          message: errorMessage,
          error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
      }
    });
  } catch (error) {
    // FIXED: Catch any unexpected errors to prevent server crash
    console.error('Unexpected error in resume analysis:', error);
    res.status(500).json({ 
      message: 'Server error occurred. Please try again later.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get user's resume reports
const getReports = async (req, res) => {
  try {
    const userId = req.user._id;
    const reports = await ResumeReport.find({ userId }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  analyzeResume,
  getReports
};

