# LearnHub - Online Learning Platform

A production-ready MERN stack learning platform similar to Unacademy/Udemy with complete backend and frontend implementation.

## Features

### Phase 1 - Core Platform
- **Authentication**: JWT stored in HTTP-only cookies, role-based access (admin/student)
- **Course Management**: CRUD operations for courses with thumbnail uploads
- **Payment Integration**: Razorpay checkout with signature verification
- **Student Dashboard**: Enrolled courses, progress tracking, payment history
- **Admin Dashboard**: Course management, student management, revenue tracking

### Phase 2 - Advanced Features
- **Course Lessons**: Video player with lesson progress tracking
- **Completion Certificates**: Auto-generated certificates on course completion
- **Reviews & Ratings**: Star rating system with student reviews
- **Search Enhancement**: Full-text search on courses
- **Email Notifications**: Nodemailer for enrollment confirmations
- **File Upload**: Cloudinary integration for thumbnails & video hosting
- **Admin Analytics**: Revenue & enrollment charts with filters
- **Coupon System**: Discount codes with percentage/fixed amount support

## Tech Stack

### Frontend
- React (Vite)
- Tailwind CSS v4
- Axios (with credentials)
- React Router v7
- React Context for authentication state
- React Hot Toast for notifications
- React Icons

### Backend
- Node.js + Express.js
- MongoDB with Mongoose
- JWT authentication (HTTP-only cookies)
- bcrypt for password hashing
- Razorpay payment integration
- Cloudinary file uploads
- Nodemailer email service

## Project Structure

```
learnhub/
├── backend/
│   ├── config/         # DB, Cloudinary, Razorpay config
│   ├── controllers/    # Route handlers
│   ├── middleware/      # Auth, error handling, file upload
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API routes
│   ├── utils/          # Helpers (JWT, email, upload)
│   └── server.js       # Entry point
├── frontend/
│   └── src/
│       ├── components/ # Reusable UI components
│       ├── context/    # Auth context provider
│       ├── hooks/      # Custom hooks
│       ├── pages/      # Page components
│       │   ├── admin/  # Admin pages
│       │   ├── public/ # Public pages
│       │   └── student/# Student pages
│       ├── services/   # API service layer
│       └── utils/      # Utility functions
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Razorpay account (for payments)
- Cloudinary account (for file uploads)

### 1. Clone and install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment variables

```bash
# Backend - copy and edit .env
cp backend/.env.example backend/.env
# Edit backend/.env with your credentials

# Frontend - copy and edit .env
cp frontend/.env.example frontend/.env
```

#### Backend `.env` variables:
| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for JWT token signing |
| `JWT_EXPIRE` | Token expiry (default: 7d) |
| `RAZORPAY_KEY_ID` | Razorpay API key |
| `RAZORPAY_KEY_SECRET` | Razorpay API secret |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `SMTP_HOST` | SMTP server host |
| `SMTP_PORT` | SMTP server port |
| `SMTP_USER` | SMTP username |
| `SMTP_PASS` | SMTP password |
| `FROM_EMAIL` | Sender email address |
| `FROM_NAME` | Sender display name |
| `FRONTEND_URL` | Frontend URL for CORS |

### 3. Start the application

```bash
# Start backend (port 5000)
cd backend
npm run dev

# Start frontend (port 5173)
cd frontend
npm run dev
```

### 4. Access the application
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## API Routes

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Courses
- `GET /api/courses` - List courses (with search, filter, pagination)
- `GET /api/courses/:id` - Get course details
- `POST /api/courses` - Create course (admin)
- `PUT /api/courses/:id` - Update course (admin)
- `DELETE /api/courses/:id` - Delete course (admin)

### Lessons
- `GET /api/lessons/:courseId` - Get lessons for a course
- `POST /api/lessons/:courseId` - Add lesson (admin)
- `DELETE /api/lessons/:id` - Delete lesson (admin)

### Enrollment
- `POST /api/enroll` - Enroll in course
- `GET /api/my-courses` - Get enrolled courses
- `GET /api/enrollment/:courseId` - Get enrollment details
- `PUT /api/enrollment/:courseId/progress` - Update lesson progress

### Payments
- `POST /api/payment/create-order` - Create Razorpay order
- `POST /api/payment/verify` - Verify payment
- `GET /api/payment/history` - Get payment history

### Reviews
- `GET /api/reviews/:courseId` - Get course reviews
- `POST /api/reviews/:courseId` - Add review
- `DELETE /api/reviews/:id` - Delete review

### Coupons
- `GET /api/coupons` - List coupons (admin)
- `POST /api/coupons` - Create coupon (admin)
- `POST /api/coupons/validate` - Validate coupon
- `PUT /api/coupons/:id` - Update coupon (admin)
- `DELETE /api/coupons/:id` - Delete coupon (admin)

### Admin
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/students` - List students
- `GET /api/admin/payments` - List payments
- `GET /api/admin/analytics/revenue` - Revenue analytics
- `GET /api/admin/analytics/enrollments` - Enrollment analytics

## Development Rules
- ES Modules (`import`/`export`) used throughout
- `"type": "module"` set in both package.json files
- JWT stored in HTTP-only cookies (not Authorization headers)
- Cookie-parser middleware for reading tokens
- Role-based authorization (admin/student)
