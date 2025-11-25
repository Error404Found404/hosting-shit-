require('dotenv').config(); //this loads up the environment variables
const PORT = process.env.BACKEND_PORT || 3001;

//CORE MODULES
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const cookieParser = require('cookie-parser');

const app = express();

// Request logging middleware - MUST BE FIRST
app.use((req, res, next) => {
  console.log(`🌐 Incoming request: ${req.method} ${req.url}`);
  
  // Only log detailed headers in development
  if (process.env.NODE_ENV !== 'production') {
    const safeHeaders = { ...req.headers };
    // Redact sensitive headers
    if (safeHeaders.authorization) safeHeaders.authorization = '[REDACTED]';
    if (safeHeaders.cookie) safeHeaders.cookie = '[REDACTED]';
    console.log('📦 Headers:', safeHeaders);
  }
  
  if (req.body && Object.keys(req.body).length > 0) {
    const safeBody = { ...req.body };
    // Redact all password fields
    Object.keys(safeBody).forEach(key => {
      if (key.toLowerCase().includes('password') || key.toLowerCase().includes('token')) {
        safeBody[key] = '[REDACTED]';
      }
    });
    console.log('📝 Body:', safeBody);
  }
  next();
});

//MIDDLEWARE
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Added to handle URL-encoded data
app.use(cookieParser()); // Parse cookies
// Fixed CORS configuration with explicit preflight handling
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // List of allowed origins
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:5173', // Vite dev server
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001',
      'http://127.0.0.1:5173'
    ];
    
    // Check if origin is in allowed list
    if (allowedOrigins.indexOf(origin) !== -1) {
      console.log('✅ CORS: Allowing origin:', origin);
      callback(null, true);
    } else {
      console.log('❌ CORS: Blocked origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Length', 'Authorization'],
  maxAge: 86400 // 24 hours
};

app.use(cors(corsOptions));

// CRITICAL: Global OPTIONS handling for ALL API routes - positioned AFTER CORS middleware
app.options('*', (req, res) => {
  console.log('📡 CORS Preflight request for:', req.url, 'from origin:', req.headers.origin);
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Max-Age', '86400');
  res.status(200).end();
});

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));
console.log('✅ Static files serving enabled from /public');

//CONNECTION TO MONGODB
console.log('🔄 Attempting MongoDB connection...');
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

// Monitor MongoDB connection
mongoose.connection.on('connected', () => {
  console.log('✅ MongoDB connected successfully');
});

mongoose.connection.on('error', (err) => {
  console.log('❌ MongoDB connection error:', err.message);
});

// STUDENT ROUTES
console.log('🔄 Loading API routes...');
const StudentAuth = require('./Routes/Student/StudentAuth');
const Attendance = require('./Routes/Student/Attendance');
const Calendar = require('./Routes/Student/Calendar');
const Homework = require('./Routes/Student/Homework');
const Marks = require('./Routes/Student/Marks');
const Notice = require('./Routes/Student/Notice');
const Timetable = require('./Routes/Student/Timetable');

app.use('/api/students', StudentAuth);
app.use('/api/students/Attendance',Attendance);
app.use('/api/students/Calendar',Calendar);
app.use('/api/students/Homework',Homework);
app.use('/api/students/Marks',Marks);
app.use('/api/students/Notice',Notice);
app.use('/api/students/Timetable',Timetable);
console.log('✅ All API routes loaded');

//ADMIN ROUTES
const AdminAuth = require('./Routes/Admin/AdminAuth');
const AdminStudents = require('./Routes/Admin/Student');
const AdminTeachers = require('./Routes/Admin/Teacher');
const AdminClasses = require('./Routes/Admin/Class');
const AdminCalendar = require('./Routes/Admin/Calendar');
const AdminAudit = require('./Routes/Admin/Audit');
const AdminDashboard = require('./Routes/Admin/Dashboard');
const AdminMarks = require('./Routes/Admin/Marks');
const AdminAttendance = require('./Routes/Admin/Attendance');
const AdminNotices = require('./Routes/Admin/Notice');

app.use('/api/admin', AdminAuth);
app.use('/api/admin/students', AdminStudents);
app.use('/api/admin/teachers', AdminTeachers);
app.use('/api/admin/classes', AdminClasses);
app.use('/api/admin/calendar', AdminCalendar);
app.use('/api/admin/audit', AdminAudit);
app.use('/api/admin/dashboard', AdminDashboard);
app.use('/api/admin/marks', AdminMarks);
app.use('/api/admin/attendance', AdminAttendance);
app.use('/api/admin/notices', AdminNotices);

console.log('✅ Admin routes loaded');

//TEACHER ROUTES
const TeacherAuth = require('./Routes/Teacher/TeacherAuth');
const TeacherAttendance = require('./Routes/Teacher/Attendance');
const TeacherCalendar = require('./Routes/Teacher/Calendar');
const TeacherHomework = require('./Routes/Teacher/Homework');
const TeacherMarks = require('./Routes/Teacher/Marks');
const TeacherTimetable = require('./Routes/Teacher/Timetable');
const TeacherNotice = require('./Routes/Teacher/Notice');

app.use('/api/teachers', TeacherAuth);
app.use('/api/teachers/Attendance', TeacherAttendance);
app.use('/api/teachers/Calendar', TeacherCalendar);
app.use('/api/teachers/Homework', TeacherHomework);
app.use('/api/teachers/Marks', TeacherMarks);
app.use('/api/teachers/Timetable', TeacherTimetable);
app.use('/api/teachers/Notice', TeacherNotice);

console.log('✅ Teacher routes loaded');


// Health check endpoint
app.get('/healthz', (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: 'disconnected'
  };
  
  // Check MongoDB connection status
  if (mongoose.connection.readyState === 1) {
    health.database = 'connected';
  } else if (mongoose.connection.readyState === 2) {
    health.database = 'connecting';
  }
  
  const statusCode = health.database === 'connected' ? 200 : 503;
  res.status(statusCode).json(health);
});

// API health check endpoint
app.get('/api/healthz', (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: 'disconnected'
  };
  
  // Check MongoDB connection status
  if (mongoose.connection.readyState === 1) {
    health.database = 'connected';
  } else if (mongoose.connection.readyState === 2) {
    health.database = 'connecting';
  }
  
  const statusCode = health.database === 'connected' ? 200 : 503;
  res.status(statusCode).json(health);
});

// Default Route - Serve HTML file with logging
app.get('/', (req, res) => {
  console.log('📄 Serving landing page request');
  res.sendFile(path.join(__dirname, 'public', 'index.html'), (err) => {
    if (err) {
      console.log('❌ HTML file not found, sending fallback message');
      res.send('Student Portal API is running!');
    } else {
      console.log('✅ HTML file served successfully');
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

// 404 Requsest handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Local: http://localhost:${PORT}`);
  console.log(`🌐 Public: http://0.0.0.0:${PORT}`);
  console.log('📊 Ready to accept requests...');
});
