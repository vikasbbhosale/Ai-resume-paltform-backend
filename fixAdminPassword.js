// Script to fix admin password
// Run this file: node fixAdminPassword.js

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
  
  const email = 'vikasbhosale123@gmail.com';
  const password = 'Vikas2006';
  const name = 'Vikas Bhosale';

  try {
    // Check if user exists
    let user = await User.findOne({ email });
    
    if (user) {
      // Update existing user - set password and role
      user.password = password; // Will be hashed by pre-save hook
      user.role = 'ADMIN';
      user.name = name;
      await user.save();
      console.log(`✅ User "${email}" updated with new password and ADMIN role`);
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
    }
    
    console.log(`\n📧 Email: ${email}`);
    console.log(`🔑 Password: ${password}`);
    console.log(`👤 Name: ${name}`);
    console.log('\n🎉 Admin credentials updated!');
    console.log('👉 Now you can login with these credentials');
    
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

