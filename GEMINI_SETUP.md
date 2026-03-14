# Gemini API Setup Guide

## Changes Made:
- ✅ Replaced OpenAI SDK with Google Gemini SDK
- ✅ Updated all controllers to use Gemini API
- ✅ Changed model to `gemini-2.0-flash-exp`

## Installation:

1. **Install Gemini SDK:**
   ```bash
   cd backend
   npm install @google/generative-ai
   ```

2. **Update .env file:**
   ```env
   # Remove or comment out OPENAI_API_KEY
   # OPENAI_API_KEY=your-openai-api-key-here
   
   # Add Gemini API Key
   GEMINI_API_KEY=your-gemini-api-key-here
   ```

3. **Get Gemini API Key:**
   - Go to: https://aistudio.google.com/app/apikey
   - Click "Create API Key"
   - Copy the API key (starts with `AIzaSy...`)
   - Add it to your `.env` file as `GEMINI_API_KEY`

## Updated Controllers:
- ✅ `resumeController.js` - Now uses Gemini
- ✅ `careerAIController.js` - Now uses Gemini  
- ✅ `englishCoachController.js` - Now uses Gemini

## Model Used:
- Model: `gemini-2.0-flash-exp` (Gemini 2.0 Flash Experimental)

## Error Handling:
- 401: Invalid API key
- 429: Rate limit exceeded
- 402: Quota exceeded

## After Setup:
1. Restart backend server: `npm run dev`
2. Test the features - they should work with Gemini now!

