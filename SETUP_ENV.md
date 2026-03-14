# Environment Setup Instructions

## Create .env File

Create a file named `.env` in the `backend` directory with the following content:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/ai-career-platform

# JWT Secret Key (Generate a strong random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-make-it-long-and-random

# OpenAI API Key
# Get your API key from: https://platform.openai.com/api-keys
OPENAI_API_KEY=your-openai-api-key-here

# Razorpay Configuration
# Get your keys from: https://dashboard.razorpay.com/app/keys
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret
```

## Quick Setup (Windows PowerShell)

Run this command in the backend directory:

```powershell
@"
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/ai-career-platform

# JWT Secret Key
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-make-it-long-and-random

# OpenAI API Key
OPENAI_API_KEY=your-openai-api-key-here

# Razorpay Configuration
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret
"@ | Out-File -FilePath .env -Encoding utf8
```

## Quick Setup (Linux/Mac)

Run this command in the backend directory:

```bash
cat > .env << 'EOF'
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/ai-career-platform

# JWT Secret Key
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-make-it-long-and-random

# OpenAI API Key
OPENAI_API_KEY=your-openai-api-key-here

# Razorpay Configuration
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret
EOF
```

## Important Notes

1. **Replace placeholder values** with your actual API keys and secrets
2. **Never commit** the `.env` file to git (it's already in .gitignore)
3. **OpenAI API Key**: Get from https://platform.openai.com/api-keys
4. **Razorpay Keys**: Get from https://dashboard.razorpay.com/app/keys
5. **JWT Secret**: Use a long, random string for production

## For Development/Testing

You can use placeholder values for now, but:
- OpenAI features (Career AI, Resume Analyzer, English Coach) won't work without a valid API key
- Payment features won't work without Razorpay keys
- The server will start but these features will return errors when used

