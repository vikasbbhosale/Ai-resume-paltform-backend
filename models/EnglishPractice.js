// EnglishPractice Model - Stores English coaching practice sessions
const mongoose = require('mongoose');

const englishPracticeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  practiceType: {
    type: String,
    enum: ['SPEAKING', 'GRAMMAR', 'CONVERSATION'],
    required: true
  },
  userInput: {
    type: String,
    required: true
  },
  feedback: {
    type: String,
    required: true
  },
  grammarScore: {
    type: Number,
    min: 0,
    max: 100
  },
  confidenceScore: {
    type: Number,
    min: 0,
    max: 100
  },
  suggestions: [String],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('EnglishPractice', englishPracticeSchema);

