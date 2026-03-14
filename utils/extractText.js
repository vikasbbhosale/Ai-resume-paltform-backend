// Utility function to extract text from PDF files
// Note: In production, use pdf-parse or similar library
const fs = require('fs');
const path = require('path');

// Simple text extraction (for demo purposes)
// In production, use pdf-parse: const pdf = require('pdf-parse');
const extractText = async (filePath) => {
  try {
    // For demo: if it's a text file, read it directly
    // In production, use pdf-parse for PDF files
    const fileExtension = path.extname(filePath).toLowerCase();
    
    if (fileExtension === '.txt') {
      return fs.readFileSync(filePath, 'utf-8');
    }
    
    // For PDF files, you would use:
    // const dataBuffer = fs.readFileSync(filePath);
    // const data = await pdf(dataBuffer);
    // return data.text;
    
    // Demo fallback
    return 'Resume content extracted from file. In production, use pdf-parse library for PDF extraction.';
  } catch (error) {
    throw new Error('Failed to extract text from file');
  }
};

module.exports = extractText;

