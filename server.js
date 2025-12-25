require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const createAdminIfNotExists = require('./src/utils/createAdmin');

const app = express();

/* ===============================
   🔹 DATABASE CONNECTION
================================ */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/advocate_automated',
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ MongoDB connection failed');
    console.error(error);
    process.exit(1);
  }
};

connectDB().then(() => {
  createAdminIfNotExists();
});

/* ===============================
   🔹 GLOBAL MIDDLEWARES
================================ */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ===============================
   🔹 BASIC TEST ROUTES
================================ */
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'AdvocateAutomated API is running 🚀',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is healthy',
    database:
      mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString(),
  });
});

/* ===============================
   🔹 LOAD ROUTES (FAIL FAST)
================================ */
let authRoutes;
let adminRoutes;
let caseRoutes;
let taskRoutes;
let paymentRoutes;
let evidenceRoutes;

try {
  authRoutes = require('./src/routes/authRoutes');
  console.log('✅ Auth routes loaded');
} catch (err) {
  console.error('❌ Auth routes failed to load');
  console.error(err);
  process.exit(1);
}

try {
  adminRoutes = require('./src/routes/adminRoutes');
  console.log('✅ Admin routes loaded');
} catch (err) {
  console.error('❌ Admin routes failed to load');
  console.error(err);
  process.exit(1);
}

try {
  caseRoutes = require('./src/routes/caseRoutes');
  console.log('✅ Case routes loaded');
} catch (err) {
  console.error('❌ Case routes failed to load');
  console.error(err);
  process.exit(1);
}

try {
  taskRoutes = require('./src/routes/taskRoutes');
  console.log('✅ Task routes loaded');
} catch (err) {
  console.error('❌ Task routes failed to load');
  console.error(err);
  process.exit(1);
}

try {
  paymentRoutes = require('./src/routes/paymentRoutes');
  console.log('✅ Payment routes loaded');
} catch (err) {
  console.error('❌ Payment routes failed to load');
  console.error(err);
  process.exit(1);
}

try {
  evidenceRoutes = require('./src/routes/evidenceRoutes');
  console.log('✅ Evidence routes loaded');
} catch (err) {
  console.error('❌ Evidence routes failed to load');
  console.error(err);
  process.exit(1);
}

/* ===============================
   🔹 REGISTER API ROUTES
================================ */
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/evidence', evidenceRoutes);

/* ===============================
   🔹 404 HANDLER (ALWAYS LAST)
================================ */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    availableRoutes: [
      'GET /',
      'GET /api/health',
      'POST /api/auth/register',
      'POST /api/auth/login',
      'POST /api/cases',
      'GET /api/cases/*',
      'GET /api/tasks/*',
      'GET /api/payments',
      'POST /api/payments',
      'GET /api/evidence/*'
    ]
  });
});

/* ===============================
   🔹 GLOBAL ERROR HANDLER
================================ */
app.use((err, req, res, next) => {
  console.error('❌ Global Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

/* ===============================
   🔹 START SERVER
================================ */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════╗
║   AdvocateAutomated Server Running 🚀    ║
╠═══════════════════════════════════════════╣
║   Port : ${PORT.toString().padEnd(31)}║
║   URL  : http://localhost:${PORT.toString().padEnd(20)}║
╚═══════════════════════════════════════════╝
  `);
});

module.exports = app;
