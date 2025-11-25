require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const cookieParser = require('cookie-parser');

const app = express();

// Request logging middleware - MUST BE FIRST
app.use((req, res, next) => {
  console.log(`🌐 Incoming request: ${req.method} ${req.url}`);
  next();
});

//MIDDLEWARE
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001',
      'http://127.0.0.1:5173'
    ];
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Length', 'Authorization'],
  maxAge: 86400
};

app.use(cors(corsOptions));

// OPTIONS handling
app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Max-Age', '86400');
  res.status(200).end();
});

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Database connection (optional)
const connectDB = require('./config/database');
connectDB().then(connected => {
  if (connected) {
    console.log('✅ MongoDB connection initiated successfully');
  } else {
    console.log('⚠️  Server starting without database connection');
  }
}).catch(err => {
  console.error('❌ Database connection error:', err.message);
  console.log('⚠️  Server starting without database connection');
});

// STEP-BY-STEP ROUTE TESTING
console.log('🔄 Starting route loading test...');

try {
  console.log('📋 Testing student routes...');
  const StudentAuth = require('./Routes/Student/StudentAuth');
  const Attendance = require('./Routes/Student/Attendance');
  console.log('✅ Student routes loaded successfully');
  
  app.use('/api/students', StudentAuth);
  app.use('/api/students/Attendance', Attendance);
  
} catch (error) {
  console.error('❌ Error loading student routes:', error.message);
  console.log('📋 Student routes - SKIPPED DUE TO ERROR');
}

try {
  console.log('📋 Testing admin routes...');
  const AdminAuth = require('./Routes/Admin/AdminAuth');
  const AdminStudents = require('./Routes/Admin/Student');
  console.log('✅ Admin routes loaded successfully');
  
  app.use('/api/admin', AdminAuth);
  app.use('/api/admin/students', AdminStudents);
  
} catch (error) {
  console.error('❌ Error loading admin routes:', error.message);
  console.log('📋 Admin routes - SKIPPED DUE TO ERROR');
}

try {
  console.log('📋 Testing teacher routes...');
  const TeacherAuth = require('./Routes/Teacher/TeacherAuth');
  console.log('✅ Teacher routes loaded successfully');
  
  app.use('/api/teachers', TeacherAuth);
  
} catch (error) {
  console.error('❌ Error loading teacher routes:', error.message);
  console.log('📋 Teacher routes - SKIPPED DUE TO ERROR');
}

// Basic routes
app.get('/healthz', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/healthz', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/', (req, res) => {
  res.send('Student Portal API is running!');
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.BACKEND_PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log('📊 Ready to accept requests...');
});