console.log('🔍 Testing route file requires individually...\n');

const routeFiles = [
  'Student/StudentAuth',
  'Student/Attendance', 
  'Student/Calendar',
  'Student/Homework',
  'Student/Marks',
  'Student/Notice',
  'Student/Timetable',
  'Admin/AdminAuth',
  'Admin/Student',
  'Admin/Teacher', 
  'Admin/Class',
  'Admin/Calendar',
  'Admin/Audit',
  'Admin/Dashboard',
  'Admin/Marks',
  'Admin/Attendance',
  'Admin/Notice',
  'Teacher/TeacherAuth',
  'Teacher/Attendance',
  'Teacher/Calendar',
  'Teacher/Homework',
  'Teacher/Marks',
  'Teacher/Timetable',
  'Teacher/Notice'
];

let workingFiles = 0;
let failingFiles = 0;

for (const file of routeFiles) {
  try {
    console.log(`🧪 Testing require: ${file}`);
    
    // Just try to require the file without using it
    require(`./Routes/${file}`);
    
    console.log(`✅ Success: ${file}`);
    workingFiles++;
    
  } catch (error) {
    console.log(`❌ Error in ${file}:`, error.message);
    console.log(`   Stack: ${error.stack.split('\n')[1]?.trim()}`);
    failingFiles++;
  }
  
  console.log('---');
}

console.log(`\n📊 Test Results:`);
console.log(`✅ Working files: ${workingFiles}`);
console.log(`❌ Failing files: ${failingFiles}`);

if (failingFiles > 0) {
  console.log('\n🚨 Found problematic files! Check the errors above.');
} else {
  console.log('\n🎉 All route files load successfully! The issue might be in Express configuration.');
}