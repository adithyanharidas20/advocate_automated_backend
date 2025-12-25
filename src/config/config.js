require('dotenv').config();

const config = {
  // Server Configuration
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database
  mongoURI: process.env.MONGO_URI,
  
  // JWT Configuration
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  jwtExpire: process.env.JWT_EXPIRE || '30d',
  
  // Cloudinary Configuration
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET
  },
  
  // Payment Gateway (for future implementation)
  payment: {
    razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET,
    stripeSecretKey: process.env.STRIPE_SECRET_KEY
  },
  
  // Email Configuration (for notifications and reminders)
  email: {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    user: process.env.EMAIL_USER,
    password: process.env.EMAIL_PASSWORD,
    from: process.env.EMAIL_FROM || 'noreply@advocateautomated.com'
  },
  
  // Client URL (for CORS)
  clientURL: process.env.CLIENT_URL || 'http://localhost:3000',
  
  // File Upload Limits
  maxFileSize: 10 * 1024 * 1024, // 10MB
  
  // Pagination
  defaultPageSize: 10,
  maxPageSize: 100,
  
  // User Roles
  roles: {
    ADMIN: 'admin',
    ADVOCATE: 'advocate',
    JUNIOR_ADVOCATE: 'junior_advocate',
    CLIENT: 'client'
  },
  
  // Case Status Options
  caseStatus: {
    PENDING: 'pending',
    ACTIVE: 'active',
    ON_HOLD: 'on_hold',
    CLOSED: 'closed',
    WON: 'won',
    LOST: 'lost'
  },
  
  // Payment Status
  paymentStatus: {
    PENDING: 'pending',
    COMPLETED: 'completed',
    FAILED: 'failed',
    REFUNDED: 'refunded'
  },
  
  // Task Status
  taskStatus: {
    PENDING: 'pending',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    OVERDUE: 'overdue'
  }
};

// Validate required environment variables
const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET'];

requiredEnvVars.forEach((envVar) => {
  if (!process.env[envVar]) {
    console.error(`Error: ${envVar} is not defined in environment variables`);
    if (config.nodeEnv === 'production') {
      process.exit(1);
    }
  }
});

module.exports = config;