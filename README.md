# SkillzUp - Digital Course Selling Web App

A full-stack course selling platform built with Node.js, Express.js, EJS, and MongoDB.

## Features

### User Panel
- User authentication (Login/Signup)
- Browse courses by category
- Course details with chapter/video preview
- Secure payment via Razorpay
- Watch purchased courses
- User profile management

### Admin Panel
- Dashboard with statistics
- Banner management
- Course, Chapter, Video management
- User management
- Order & Payment tracking
- App settings

## Tech Stack

- **Backend:** Node.js, Express.js
- **Template Engine:** EJS
- **Database:** MongoDB with Mongoose
- **Styling:** Tailwind CSS (CDN)
- **Icons:** Font Awesome
- **Payments:** Razorpay

## Installation

1. Clone or download the project

2. Install dependencies:
   ```bash
   cd skillzup
   npm install
   ```

3. Create `.env` file from example:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your configuration:
   ```
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/skillzup
   SESSION_SECRET=your-super-secret-key
   RAZORPAY_KEY_ID=your_razorpay_key
   RAZORPAY_KEY_SECRET=your_razorpay_secret
   ```

5. Start MongoDB server

6. Run the application:
   ```bash
   # Development
   npm run dev

   # Production
   npm start
   ```

7. Open http://localhost:3000 in your browser

## Default Admin Credentials

- **Username:** admin
- **Password:** 123456

> Change these after first login!

## Project Structure

```
skillzup/
├── config/          # Database configuration
├── controllers/     # Route controllers
├── middleware/      # Auth & upload middleware
├── models/          # Mongoose models
├── public/          # Static assets
│   ├── css/
│   ├── js/
│   └── uploads/
├── routes/          # Express routes
├── views/           # EJS templates
│   ├── admin/
│   ├── common/
│   └── user/
├── server.js        # Main entry point
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/signup` - User registration
- `POST /api/login` - User login
- `GET /logout` - User logout
- `POST /api/admin/login` - Admin login

### User Routes
- `GET /user` - Home page
- `GET /user/profile` - Profile page
- `GET /user/mycourses` - Purchased courses
- `GET /user/help` - Help page

### Course Routes
- `GET /course` - All courses
- `GET /course/:id` - Course detail
- `GET /course/buy/:id` - Buy page
- `GET /course/watch/:courseId` - Watch course

### Payment Routes
- `POST /payment/create-order` - Create Razorpay order
- `POST /payment/verify` - Verify payment

### Admin Routes
- `GET /admin` - Dashboard
- CRUD for banners, courses, chapters, videos
- User management
- Settings

## Security Features

- Session-based authentication
- Password hashing with bcrypt
- Course access middleware
- Input validation
- Secure video streaming (no direct URLs)
- Server-side Razorpay verification

## License

MIT
