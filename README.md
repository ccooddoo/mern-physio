# PhysioCare - Physiotherapy Booking Website

A modern, professional MERN (MongoDB, Express, React, Node.js) application for physiotherapy clinic management.

## Features

- ✨ Modern, responsive UI with beautiful gradient design
- 📅 Online appointment booking system
- 👨‍⚕️ Therapist profile showcase
- 📊 Real-time statistics dashboard
- 🗄️ MongoDB database with pre-seeded therapist data
- 🔌 RESTful API backend
- 📱 Mobile-responsive design
- 🔐 **Role-based authentication** - Doctor/Admin login with protected dashboard
- 📧 **Email receipts** - Automatic booking confirmations & approval notifications
- ⏱️ **Time slot management** - Available slots display & therapist assignment
- ✅ **Appointment status tracking** - Pending, Approved, Rejected, Completed

## Prerequisites

- Node.js (>=18)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

## Installation & Setup

### 1. Clone and Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Database & Email

Create a `.env` file in the `/server` directory:

```
MONGO_URI=mongodb://localhost:27017/physio
PORT=5000
NODE_ENV=development

# Email Configuration (Optional but recommended)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

**Database Options for MONGO_URI:**
- **Local MongoDB**: `mongodb://localhost:27017/physio` (requires MongoDB running locally)
- **MongoDB Atlas**: `mongodb+srv://username:password@cluster.mongodb.net/physio` (cloud database)

**Email Configuration (Optional):**
- To enable email receipts, add your Gmail credentials:
  1. Enable 2FA on your Google account
  2. Generate an [App Password](https://myaccount.google.com/apppasswords)
  3. Use the app password in `EMAIL_PASSWORD`
- If no email config is provided, emails will use Ethereal test service (won't actually send)

### 3. Seed Initial Data

Populate the database with therapist profiles:

```bash
cd server
npm run seed
```

This will add 5 sample therapists to your database.

### 4. Start the Application

**Terminal 1 - Start Backend Server:**
```bash
cd server
npm run dev
```
Server runs on: `http://localhost:5000`

**Terminal 2 - Start Frontend Dev Server:**
```bash
cd client
npm run dev
```
Frontend runs on: `http://localhost:5173`

### 5. Access the Website

Open your browser and navigate to: **http://localhost:5173**

## Project Structure

```
mern-physio/
├── client/                  # React Frontend
│   ├── src/
│   │   ├── pages/          # Page components
│   │   │   ├── Home.jsx
│   │   │   ├── Booking.jsx
│   │   │   └── Therapists.jsx
│   │   ├── App.jsx
│   │   ├── index.css       # Styling
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
│
├── server/                  # Express Backend
│   ├── models/             # Database models
│   │   ├── Appointment.js
│   │   ├── Therapist.js
│   │   └── Schedule.js
│   ├── routes/             # API routes
│   │   ├── appointments.js
│   │   └── therapists.js
│   ├── services/           # Business logic
│   │   └── emailService.js
│   ├── db.js               # Database connection
│   ├── index.js            # Main server file
│   ├── seed.js             # Seed script
│   ├── .env                # Environment variables
│   └── package.json
│
└── README.md
```

## Authentication & Doctor Dashboard

### Login Credentials (for testing):

**Doctor Account:**
- Email: `doctor@physio.com`
- Password: `doctor123`

**Admin Account:**
- Email: `admin@physio.com`
- Password: `admin123`

### Doctor Dashboard Features:
- ✓ View all appointment requests
- ✓ Filter by status (Pending, Approved, Rejected)
- ✓ Approve & assign therapist to appointments
- ✓ Reject with optional reason message
- ✓ Track appointment status in real-time

### Access Points:
- **Doctor Login Page**: Click "Doctor Login" in header or visit `/login`
- **Doctor Dashboard**: `/admin` (protected route - requires login)

## Email Receipts

Patients receive automatic emails for:
- **Booking Confirmation** - Sent immediately after appointment request
- **Approval Notification** - Sent when doctor approves with therapist assignment
- **Rejection Notice** - Sent when doctor rejects with reason (if provided)

### Setting up Email (Optional):
1. Configure Gmail credentials in `.env`
2. Enable 2FA on Google account
3. Generate App Password from [Google Account Settings](https://myaccount.google.com/apppasswords)
4. Add to .env: `EMAIL_USER=your-email@gmail.com` and `EMAIL_PASSWORD=your-app-password`

## API Endpoints

### Appointments
- `GET /api/appointments` - Get all appointments
- `GET /api/appointments/status/:status` - Get appointments by status
- `POST /api/appointments` - Create new appointment (sends receipt email)
- `PATCH /api/appointments/:id/approve` - Approve appointment (sends confirmation email)
- `PATCH /api/appointments/:id/reject` - Reject appointment (sends rejection email)
- `PATCH /api/appointments/:id/assign-therapist` - Assign therapist to appointment
- `GET /api/appointments/available-slots/:therapistId` - Get available time slots
- `DELETE /api/appointments/:id` - Delete appointment

### Therapists
- `GET /api/therapists` - Get all therapists
- `POST /api/therapists` - Add new therapist

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running (if using local)
- Check `MONGO_URI` in `.env` file
- For MongoDB Atlas, verify connection string and IP whitelist

### Port Already in Use
```bash
# Change port in server/.env
PORT=5001
```

### Dependencies Not Installing
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## Building for Production

```bash
# Build client
cd client
npm run build

# Start production server
cd ../server
npm start
```

## Deployment

Deploy to platforms like Render, Heroku, or Vercel:

1. Push code to GitHub
2. Connect repository to deployment platform
3. Set environment variable: `MONGO_URI`
4. Build: `npm install && npm run build --prefix client && npm install --prefix server`
5. Start: `npm start --prefix server`

## Technologies Used

- **Frontend**: React 18, React Router, Axios, Vite
- **Backend**: Express.js, Node.js
- **Database**: MongoDB, Mongoose
- **Styling**: CSS3 with responsive design

## License

MIT

