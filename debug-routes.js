const express = require('express');
const pathToRegexp = require('path-to-regexp');

// Debug function to test route parameters
function testRouteParameter(path, routeName) {
    try {
        console.log(`Testing route: ${routeName} -> ${path}`);
        const keys = [];
        pathToRegexp(path, keys);
        console.log(`✅ Success: ${routeName} - Parameters:`, keys.map(k => k.name));
        return true;
    } catch (error) {
        console.log(`❌ Error in ${routeName} (${path}):`, error.message);
        return false;
    }
}

console.log('🔍 Testing all route patterns...\n');

// Test all route patterns from the application
const routes = [
    // From app.js
    ['/', 'Root route'],
    ['/healthz', 'Health check'],
    ['/api/healthz', 'API health check'],
    ['/api/students', 'Student auth'],
    ['/api/students/Attendance', 'Student attendance'],
    ['/api/students/Calendar', 'Student calendar'],
    ['/api/students/Homework', 'Student homework'],
    ['/api/students/Marks', 'Student marks'],
    ['/api/students/Notice', 'Student notice'],
    ['/api/students/Timetable', 'Student timetable'],
    ['/api/admin', 'Admin auth'],
    ['/api/admin/students', 'Admin students'],
    ['/api/admin/teachers', 'Admin teachers'],
    ['/api/admin/classes', 'Admin classes'],
    ['/api/admin/calendar', 'Admin calendar'],
    ['/api/admin/audit', 'Admin audit'],
    ['/api/admin/dashboard', 'Admin dashboard'],
    ['/api/admin/marks', 'Admin marks'],
    ['/api/admin/attendance', 'Admin attendance'],
    ['/api/admin/notices', 'Admin notices'],
    ['/api/teachers', 'Teacher auth'],
    ['/api/teachers/Attendance', 'Teacher attendance'],
    ['/api/teachers/Calendar', 'Teacher calendar'],
    ['/api/teachers/Homework', 'Teacher homework'],
    ['/api/teachers/Marks', 'Teacher marks'],
    ['/api/teachers/Timetable', 'Teacher timetable'],
    ['/api/teachers/Notice', 'Teacher notice'],
    
    // From individual route files (potential problematic ones)
    ['/:id', 'Generic ID parameter'],
    ['/:studentId', 'Student ID parameter'],
    ['/:classId', 'Class ID parameter'],
    ['/:id/date/:date', 'Student attendance by date'],
    ['/:id/summary', 'Student attendance summary'],
    ['/:id/range', 'Student attendance range'],
    ['/:id/semester/:semester', 'Student marks by semester'],
    ['/:id/deactivate', 'Student deactivation'],
    ['/:id/subjects', 'Teacher subjects management'],
    ['/subject/:subject', 'Teacher by subject'],
    ['/range', 'Homework by range'],
    ['/assign-teacher', 'Class teacher assignment'],
    ['/add-student', 'Class add student'],
    ['/remove-student', 'Class remove student'],
];

let errorCount = 0;
let successCount = 0;

routes.forEach(([path, name]) => {
    if (testRouteParameter(path, name)) {
        successCount++;
    } else {
        errorCount++;
    }
});

console.log(`\n📊 Test Results:`);
console.log(`✅ Successful routes: ${successCount}`);
console.log(`❌ Failed routes: ${errorCount}`);

if (errorCount > 0) {
    console.log('\n🚨 Found problematic routes! Check the errors above.');
} else {
    console.log('\n🎉 All routes look good! The issue might be elsewhere.');
}