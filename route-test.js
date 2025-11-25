require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const cookieParser = require('cookie-parser');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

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
app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.status(200).end();
});

console.log('🔍 Route Loading Test - Testing each route file individually...\n');

// Test each route file separately
const routeFiles = [
  { path: 'Student/StudentAuth', route: '/api/students' },
  { path: 'Student/Attendance', route: '/api/students/Attendance' },
  { path: 'Student/Calendar', route: '/api/students/Calendar' },
  { path: 'Student/Homework', route: '/api/students/Homework' },
  { path: 'Student/Marks', route: '/api/students/Marks' },
  { path: 'Student/Notice', route: '/api/students/Notice' },
  { path: 'Student/Timetable', route: '/api/students/Timetable' },
  { path: 'Admin/AdminAuth', route: '/api/admin' },
  { path: 'Admin/Student', route: '/api/admin/students' },
  { path: 'Admin/Teacher', route: '/api/admin/teachers' },
  { path: 'Admin/Class', route: '/api/admin/classes' },
  { path: 'Admin/Calendar', route: '/api/admin/calendar' },
  { path: 'Admin/Audit', route: '/api/admin/audit' },
  { path: 'Admin/Dashboard', route: '/api/admin/dashboard' },
  { path: 'Admin/Marks', route: '/api/admin/marks' },
  { path: 'Admin/Attendance', route: '/api/admin/attendance' },
  { path: 'Admin/Notice', route: '/api/admin/notices' },
  { path: 'Teacher/TeacherAuth', route: '/api/teachers' },
  { path: 'Teacher/Attendance', route: '/api/teachers/Attendance' },
  { path: 'Teacher/Calendar', route: '/api/teachers/Calendar' },
  { path: 'Teacher/Homework', route: '/api/teachers/Homework' },
  { path: 'Teacher/Marks', route: '/api/teachers/Marks' },
  { path: 'Teacher/Timetable', route: '/api/teachers/Timetable' },
  { path: 'Teacher/Notice', route: '/api/teachers/Notice' }
];

let workingRoutes = 0;
let failingRoutes = 0;

for (const routeFile of routeFiles) {
  try {
    console.log(`🧪 Testing route: ${routeFile.path} -> ${routeFile.route}`);
    
    // Create a new app for each test to isolate the issue
    const testApp = express();
    testApp.use(express.json());
    
    const router = require(`./Routes/${routeFile.path}`);
    testApp.use(route.route, router);
    
    console.log(`✅ Success: ${routeFile.path}`);
    workingRoutes++;
    
  } catch (error) {
    console.log(`❌ Error in ${routeFile.path}:`, error.message);
    failingRoutes++;
  }
  
  console.log('---');
}

console.log(`\n📊 Test Results:`);
console.log(`✅ Working routes: ${workingRoutes}`);
console.log(`❌ Failing routes: ${failingRoutes}`);

if (failingRoutes > 0) {
  console.log('\n🚨 Found problematic routes! Check the errors above.');
  
  // Basic server for manual testing
  app.get('/healthz', (req, res) => {
    res.json({ status: 'ok' });
  });
  
  const PORT = process.env.BACKEND_PORT || 3001;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Test server running on port ${PORT}`);
  });
} else {
  console.log('\n🎉 All routes work! The issue might be elsewhere.');
}