# Student Portal Backend API

![Node.js Version](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)
![Express.js](https://img.shields.io/badge/express-5.1.0-blue)
![MongoDB](https://img.shields.io/badge/mongodb-4.4+-green)
![JWT](https://img.shields.io/badge/jwt-authentication-yellow)
![License](https://img.shields.io/badge/license-ISC-orange)

A comprehensive REST API backend for a student portal system built with Node.js, Express.js, and MongoDB. This API provides complete functionality for managing students, teachers, administrators, attendance, grades, timetables, homework, notices, and more.

## 📋 Table of Contents

- [🚀 Features](#-features)
- [🛠 Technology Stack](#-technology-stack)
- [📋 Prerequisites](#-prerequisites)
- [⚡ Installation](#-installation)
- [📖 Usage Examples](#-usage-examples)
- [🔗 API Documentation](#-api-documentation)
- [🏗 Project Structure](#-project-structure)
- [🔒 Authentication & Security](#-authentication--security)
- [🚨 Error Handling](#-error-handling)
- [📊 Response Format](#-response-format)
- [🧪 Development](#-development)
- [🤝 Contributing](#-contributing)
- [📝 License](#-license)
- [🙏 Acknowledgments](#-acknowledgments)

## 🚀 Features

### Core Functionality
- **Multi-role Authentication System** - Separate access for Students, Teachers, and Administrators
- **Student Management** - Registration, profile management, and authentication
- **Attendance Tracking** - Record and monitor student attendance with detailed reporting
- **Grade Management** - Manage and track student marks and academic performance
- **Timetable System** - Create and manage class schedules and timetables
- **Homework Management** - Assign, submit, and track homework assignments
- **Notice Board** - Post announcements and important notices
- **Calendar Integration** - Event management and scheduling system

### Technical Features
- **JWT Authentication** - Secure token-based authentication system
- **Role-based Access Control** - Different permissions for students, teachers, and admins
- **RESTful API Design** - Clean and consistent API endpoints
- **MongoDB Integration** - NoSQL database with Mongoose ODM
- **CORS Support** - Cross-origin resource sharing enabled
- **Input Validation** - Comprehensive request validation and sanitization
- **Error Handling** - Robust error handling and logging
- **Health Check Endpoints** - API and system health monitoring

## 🛠 Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (JWT)
- **Password Hashing**: bcrypt
- **Process Management**: PM2
- **Development**: ESLint, nodemon
- **Package Management**: pnpm

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **MongoDB** (v4.4 or higher)
- **pnpm** package manager

## ⚡ Installation

### Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download here](https://www.mongodb.com/try/download/community)
- **npm** (comes with Node.js) or **pnpm** package manager

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**

   Using npm (recommended for most users):
   ```bash
   npm install
   ```

   Or using pnpm (if you prefer):
   ```bash
   pnpm install
   ```

3. **Environment Configuration**

   Create a `.env` file in the root directory with the following variables:

   ```env
   # Server Configuration
   BACKEND_PORT=3000
   NODE_ENV=development

   # CORS Configuration
   ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174,http://10.238.150.250:5173

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-for-portal
   JWT_EXPIRES_IN=24h

   # Database Configuration
   MONGO_URL=mongodb+srv://developer:SHTyuOhigDtPCb1b@testing.4yhosaa.mongodb.net/portal_db
   ```

   **Environment Variables Explained:**
   - `BACKEND_PORT`: Port number for the server (default: 3000)
   - `NODE_ENV`: Environment mode (development/production)
   - `ALLOWED_ORIGINS`: Comma-separated list of allowed frontend origins
   - `JWT_SECRET`: Secret key for JWT token generation (change this in production!)
   - `JWT_EXPIRES_IN`: Token expiration time (default: 24h)
   - `MONGO_URL`: MongoDB connection string

4. **Database Setup**

   Ensure MongoDB is running on your system. You can either:
   - Use a local MongoDB instance
   - Use MongoDB Atlas (cloud database)
   - Use the provided connection string in the `.env` file

5. **Start the application**

   For development (using npm):
   ```bash
   npm start
   ```

   For development (using pnpm):
   ```bash
   pnpm start
   ```

   For production with PM2:
   ```bash
   pm2 start app.js --name "student-portal-backend"
   ```

The server will start on `http://localhost:3000` (or your configured port).

### Verification

Once the server is running, you can verify it's working by visiting:
- `http://localhost:3000/` - Landing page
- `http://localhost:3000/healthz` - Health check endpoint
- `http://localhost:3000/api/healthz` - API health check with database status

## 📖 Usage Examples

### Authentication

#### Student Registration
```bash
curl -X POST http://localhost:3000/api/students/register \
  -H "Content-Type: application/json" \
  -d '{
    "studentID": "STU001",
    "firstName": "John",
    "lastName": "Doe",
    "fathersName": "Robert Doe",
    "mothersName": "Jane Doe",
    "Address": "123 Main St, City",
    "grade": 10,
    "email": "john.doe@student.com",
    "password": "securepassword"
  }'
```

#### Student Login
```bash
curl -X POST http://localhost:3000/api/students/login \
  -H "Content-Type: application/json" \
  -d '{
    "studentID": "STU001",
    "password": "securepassword"
  }'
```

#### Using JWT Token for Protected Routes
```bash
curl -X GET http://localhost:3000/api/students/dashboard \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

### Attendance Management

#### Get Student Attendance Summary
```bash
curl -X GET http://localhost:3000/api/students/Attendance/summary/STU001 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Attendance by Specific Date
```bash
curl -X GET http://localhost:3000/api/students/Attendance/date/STU001/2024-01-15 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Attendance by Date Range
```bash
curl -X GET "http://localhost:3000/api/students/Attendance/range/STU001?fromDate=2024-01-01&toDate=2024-01-31" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Admin Operations

#### Add New Student (Admin Only)
```bash
curl -X POST http://localhost:3000/api/admin/students \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "studentID": "STU002",
    "firstName": "Jane",
    "lastName": "Smith",
    "fathersName": "Michael Smith",
    "mothersName": "Sarah Smith",
    "Address": "456 Oak Ave, City",
    "grade": 9,
    "email": "jane.smith@student.com",
    "password": "studentpassword"
  }'
```

#### Update Student Password (Admin Only)
```bash
curl -X POST http://localhost:3000/api/students/admin/update-password \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "studentID": "STU001",
    "newPassword": "newsecurepassword"
  }'
```

### Health Check

#### Check API Health
```bash
curl -X GET http://localhost:3000/healthz
```

#### Check Database Connection
```bash
curl -X GET http://localhost:3000/api/healthz
```

### Error Handling Examples

#### Invalid Credentials (401)
```bash
curl -X POST http://localhost:3000/api/students/login \
  -H "Content-Type: application/json" \
  -d '{
    "studentID": "INVALID_ID",
    "password": "wrongpassword"
  }'
# Response: {"message": "Student not found"}
```

#### Missing Required Fields (400)
```bash
curl -X POST http://localhost:3000/api/students/register \
  -H "Content-Type: application/json" \
  -d '{
    "studentID": "STU001"
    // Missing required fields
  }'
# Response: {"message": "All required fields must be provided"}
```

#### Duplicate Student ID (409)
```bash
curl -X POST http://localhost:3000/api/students/register \
  -H "Content-Type: application/json" \
  -d '{
    "studentID": "STU001", // Already exists
    "firstName": "John",
    "fathersName": "Robert Doe",
    "mothersName": "Jane Doe",
    "Address": "123 Main St, City",
    "grade": 10,
    "email": "john.doe@student.com",
    "password": "securepassword"
  }'
# Response: {"message": "Student ID already exists"}
```

## 🔗 API Documentation

### Authentication Endpoints

#### Student Authentication
- **POST** `/api/students/register`
  - **Description**: Register a new student account
  - **Auth**: Not required (guest only)
  - **Body**:
    ```json
    {
      "studentID": "string (required)",
      "firstName": "string (required)",
      "lastName": "string (optional)",
      "fathersName": "string (required)",
      "mothersName": "string (required)",
      "Address": "string (required)",
      "grade": "number (required)",
      "email": "string (required)",
      "password": "string (required)"
    }
    ```
  - **Response**:
    ```json
    {
      "message": "Registration successful",
      "studentID": "string",
      "token": "jwt_token",
      "expiresIn": "24h"
    }
    ```

- **POST** `/api/students/login`
  - **Description**: Authenticate student and get JWT token
  - **Auth**: Not required (guest only)
  - **Body**:
    ```json
    {
      "studentID": "string (required)",
      "password": "string (required)"
    }
    ```
  - **Response**:
    ```json
    {
      "message": "Welcome [Student Name]",
      "studentID": "string",
      "token": "jwt_token",
      "expiresIn": "24h"
    }
    ```

### Attendance Management

#### Get Attendance Summary
- **GET** `/api/students/Attendance/summary/:studentID`
  - **Description**: Get attendance statistics for a student
  - **Auth**: Required (JWT token)
  - **Response**:
    ```json
    {
      "totalPresent": 25,
      "totalAbsent": 5,
      "totalDays": 30,
      "percentage": "83.33%"
    }
    ```

#### Get Attendance by Date
- **GET** `/api/students/Attendance/date/:studentID/:date`
  - **Description**: Get attendance record for specific date
  - **Auth**: Required (JWT token)
  - **Parameters**:
    - `studentID`: Student ID
    - `date`: Date in YYYY-MM-DD format
  - **Response**:
    ```json
    {
      "date": "2024-01-15T00:00:00.000Z",
      "studentID": "STU001",
      "status": "Present"
    }
    ```

#### Get Attendance in Date Range
- **GET** `/api/students/Attendance/range/:studentID?fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD`
  - **Description**: Get attendance records within date range
  - **Auth**: Required (JWT token)
  - **Query Parameters**:
    - `fromDate`: Start date (YYYY-MM-DD)
    - `toDate`: End date (YYYY-MM-DD)
  - **Response**: Array of attendance records

### Student Management (Admin)

#### Add New Student
- **POST** `/api/admin/students`
  - **Description**: Create new student account (Admin only)
  - **Auth**: Required (Admin JWT token)
  - **Body**:
    ```json
    {
      "studentID": "string (required)",
      "firstName": "string (required)",
      "lastName": "string (optional)",
      "fathersName": "string (required)",
      "mothersName": "string (required)",
      "Address": "string (required)",
      "grade": "number (required)",
      "email": "string (required)",
      "password": "string (required)"
    }
    ```
  - **Response**:
    ```json
    {
      "message": "Student added successfully",
      "student": {
        "studentID": "string",
        "firstName": "string",
        "lastName": "string",
        "email": "string",
        "grade": "number"
      }
    }
    ```

### Complete Endpoint Reference

#### Student Routes
- `GET /api/students/dashboard` - Student dashboard (Protected)
- `GET /api/students/profile` - Student profile (Protected)
- `GET /api/students/Attendance/all/:id` - Get all attendance records
- `GET /api/students/Calendar/:id` - Get calendar events
- `GET /api/students/Homework/:id` - Get homework assignments
- `GET /api/students/Marks/:id` - Get student marks
- `GET /api/students/Notice/:id` - Get notices
- `GET /api/students/Timetable/:id` - Get timetable

#### Teacher Routes
- `POST /api/teachers/login` - Teacher login
- `GET /api/teachers/Attendance/class/:classId` - Get class attendance
- `POST /api/teachers/Attendance` - Record attendance
- `GET /api/teachers/Calendar` - Get calendar events
- `POST /api/teachers/Homework` - Assign homework
- `POST /api/teachers/Marks` - Record marks
- `POST /api/teachers/Notice` - Post notice
- `GET /api/teachers/Timetable` - Get timetable

#### Admin Routes
- `POST /api/admin/login` - Admin login
- `GET /api/admin/students` - Get all students
- `PUT /api/admin/students/:id` - Update student
- `DELETE /api/admin/students/:id` - Delete student
- `POST /api/admin/teachers` - Add new teacher
- `GET /api/admin/teachers` - Get all teachers
- `POST /api/admin/classes` - Create class
- `GET /api/admin/calendar` - Manage calendar events
- `GET /api/admin/audit` - View audit logs

#### System Health
- `GET /healthz` - API health status
- `GET /api/healthz` - Database connection status

## 🏗 Project Structure

```
backend/
├── config/
│   └── database.js          # MongoDB connection configuration
├── Controller/
│   ├── Admin/              # Admin controllers
│   ├── Student/            # Student controllers
│   └── Teacher/            # Teacher controllers
├── Middleware/
│   ├── AdminAuth.js        # Admin authentication middleware
│   ├── auth.js             # General authentication middleware
│   ├── TeacherAuth.js      # Teacher authentication middleware
│   └── validation.js       # Input validation middleware
├── Models/
│   ├── Admin.js           # Admin data model
│   ├── Attendance.js      # Attendance data model
│   ├── Calendar.js        # Calendar events model
│   ├── Class.js           # Class data model
│   ├── Homework.js        # Homework assignments model
│   ├── Marks.js           # Student marks model
│   ├── Notice.js          # Notices model
│   ├── Student.js         # Student data model
│   ├── Teacher.js         # Teacher data model
│   └── Timetable.js       # Timetable model
├── Routes/
│   ├── Admin/             # Admin API routes
│   ├── Student/           # Student API routes
│   └── Teacher/           # Teacher API routes
├── scripts/               # Database setup scripts
├── utlis/                 # Utility functions
│   ├── jwtHelpers.js      # JWT token utilities
│   └── responseHelpers.js # Response formatting utilities
├── public/                # Static files
├── app.js                 # Main application file
├── package.json           # Dependencies and scripts
└── README.md              # This file
```

## 🔒 Authentication & Security

- **JWT-based Authentication**: Stateless token-based authentication
- **Password Hashing**: bcrypt with salt rounds for secure password storage
- **CORS Configuration**: Configurable cross-origin resource sharing
- **Input Validation**: Comprehensive validation for all input data
- **Error Handling**: Secure error messages that don't expose sensitive information
- **Request Logging**: Detailed logging with sensitive data redaction

## 🚨 Error Handling

The API includes comprehensive error handling for:

- **400 Bad Request**: Invalid input data or missing required fields
- **401 Unauthorized**: Invalid or missing authentication credentials
- **403 Forbidden**: Insufficient permissions for the requested operation
- **404 Not Found**: Resource or endpoint not found
- **409 Conflict**: Duplicate data (e.g., existing student ID or email)
- **500 Internal Server Error**: Server-side errors and exceptions

## 📊 Response Format

All API responses follow a consistent format:

### Success Response
```json
{
  "message": "Operation completed successfully",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "message": "Error description",
  "error": "Detailed error information"
}
```

## 🧪 Development

### Available Scripts

- `pnpm start` - Start the production server
- `pnpm lint` - Run ESLint code analysis
- `pnpm test` - Run tests (placeholder)

### Development Setup

1. Install dependencies: `pnpm install`
2. Set up environment variables in `.env`
3. Start development server: `pnpm start`

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes**
4. **Run linting**: `pnpm lint`
5. **Commit your changes**: `git commit -m 'Add amazing feature'`
6. **Push to the branch**: `git push origin feature/amazing-feature`
7. **Open a Pull Request**

### Contribution Guidelines

- Follow the existing code style and conventions
- Add tests for new features
- Update documentation as needed
- Ensure all linting checks pass
- Maintain backward compatibility

## 📝 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Express.js](https://expressjs.com/)
- Database powered by [MongoDB](https://www.mongodb.com/)
- Authentication secured with [JSON Web Tokens](https://jwt.io/)
- Icons and UI components from various open source projects

## 📞 Support

For support and questions:

- Create an issue in the repository
- Contact the development team
- Check the API documentation

## 🔄 Version History

- **v1.0.0** - Initial release with core functionality
  - Student, Teacher, and Admin authentication
  - Attendance management system
  - Grade management
  - Timetable system
  - Notice board functionality
  - Calendar integration

## 🙏 Acknowledgments

- **Express.js Team** - For the amazing web framework that powers this API
- **MongoDB Team** - For the flexible and scalable NoSQL database
- **Mongoose ODM** - For simplifying MongoDB object modeling
- **JWT.io** - For the stateless authentication standard
- **bcrypt** - For secure password hashing
- **CORS** - For enabling cross-origin resource sharing
- **PM2** - For production process management
- **Node.js Community** - For continuous innovation and support

## 📞 Support & Contact

For support and questions:

- 📧 **Email**: Contact the development team
- 🐛 **Issues**: Create an issue in the repository
- 📚 **Documentation**: Check the API documentation above
- 🔧 **Contributing**: See contributing guidelines below

## 🔄 Version History

- **v1.0.0** - Initial release with core functionality
  - ✅ Student, Teacher, and Admin authentication
  - ✅ Attendance management system
  - ✅ Grade management
  - ✅ Timetable system
  - ✅ Notice board functionality
  - ✅ Calendar integration
  - ✅ Role-based access control
  - ✅ RESTful API design

## 🚀 Future Enhancements

- [ ] Real-time notifications with Socket.io
- [ ] File upload support for assignments
- [ ] Advanced reporting and analytics
- [ ] Mobile app API optimizations
- [ ] API rate limiting and throttling
- [ ] Comprehensive test coverage
- [ ] API documentation with Swagger/OpenAPI
- [ ] Database backup and recovery scripts

---

**Note**: Make sure to update the `JWT_SECRET` and database credentials in production for security purposes.

**⭐ If you found this project helpful, please give it a star!**
