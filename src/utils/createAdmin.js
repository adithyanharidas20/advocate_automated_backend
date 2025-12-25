const User = require('../models/User');

const createAdminIfNotExists = async () => {
  try {
    const adminEmail = 'admin@gmail.com';

    const adminExists = await User.findOne({ email: adminEmail });

    if (adminExists) {
      console.log('✅ Admin already exists');
      return;
    }

    await User.create({
      name: 'Admin',
      email: 'admin@gmail.com',
      password: 'admin@123', // 🔐 will be hashed automatically
      phone: '9961935730',
      role: 'admin',
      isApproved: true
    });

    console.log('🚀 Admin user created successfully');
    console.log('📧 Email: admin@gmail.com');
    console.log('🔑 Password: admin@123');

  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
  }
};

module.exports = createAdminIfNotExists;
