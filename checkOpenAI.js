// Script to check if OpenAI API key is configured correctly
// Run: node checkOpenAI.js

const dotenv = require('dotenv');
const OpenAI = require('openai');

// Load environment variables
dotenv.config();

console.log('🔍 Checking OpenAI Configuration...\n');

// Check if API key exists
if (!process.env.OPENAI_API_KEY) {
  console.error('❌ ERROR: OPENAI_API_KEY is not set in .env file');
  process.exit(1);
}

if (process.env.OPENAI_API_KEY === 'your-openai-api-key-here') {
  console.error('❌ ERROR: OPENAI_API_KEY is still set to placeholder value');
  console.log('👉 Please update OPENAI_API_KEY in your .env file with your actual API key');
  process.exit(1);
}

console.log('✅ OPENAI_API_KEY is set in .env file');
console.log(`📝 API Key (first 20 chars): ${process.env.OPENAI_API_KEY.substring(0, 20)}...\n`);

// Test API key by making a simple request
console.log('🧪 Testing API key with OpenAI...\n');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Make a test API call
openai.chat.completions.create({
  model: 'gpt-4.1',
  messages: [
    { role: 'user', content: 'Say "Hello" in one word.' }
  ],
  max_tokens: 5
})
.then((response) => {
  console.log('✅ SUCCESS: OpenAI API key is working!');
  console.log(`📤 Response: ${response.choices[0].message.content}`);
  console.log('\n🎉 Your OpenAI configuration is correct!');
  process.exit(0);
})
.catch((error) => {
  console.error('❌ ERROR: OpenAI API key test failed');
  console.error(`📛 Error: ${error.message}`);
  
  if (error.status === 401) {
    console.error('\n💡 This usually means:');
    console.error('   - API key is invalid');
    console.error('   - API key has been revoked');
    console.error('   - API key format is incorrect');
  } else if (error.status === 429) {
    console.error('\n💡 This usually means:');
    console.error('   - Rate limit exceeded');
    console.error('   - Quota exceeded');
  } else if (error.status === 500) {
    console.error('\n💡 This usually means:');
    console.error('   - OpenAI server error');
    console.error('   - Try again later');
  }
  
  process.exit(1);
});

