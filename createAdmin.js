// Script to create an admin user
// Run this file: node createAdmin.js

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

// Load environment variables
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-career-platform', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(async () => {
  console.log('Connected to MongoDB');
  
  // Get admin details from command line arguments or use defaults
  const email = process.argv[2] || 'vikasbhosale123@gmail.com';
  const password = process.argv[3] || 'Vikas2006';
  const name = process.argv[4] || 'Vikas Bhosale';

  try {
    // Check if admin already exists
    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      // Update existing user to admin and set new password
      existingUser.role = 'ADMIN';
      existingUser.password = password; // Will be hashed by pre-save hook
      existingUser.name = name;
      await existingUser.save();
      console.log(`✅ User "${email}" updated to ADMIN role with new password`);
    } else {
      // Create new admin user
      const admin = new User({
        name,
        email,
        password,
        role: 'ADMIN'
      });
      
      await admin.save();
      console.log(`✅ Admin user created successfully!`);
      console.log(`📧 Email: ${email}`);
      console.log(`🔑 Password: ${password}`);
    }
    
    console.log('\n🎉 You can now login as admin!');
    console.log('👉 Use "Login as Admin" button on the login page');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
  process.exit(1);
});

