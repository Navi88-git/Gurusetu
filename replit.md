# GuruSetu — Mentor-Mentee Platform

## Overview
GuruSetu is a web platform that connects students and professionals with expert mentors for career guidance, skill development, and personalized advice. Features include mentor discovery, session booking, real-time chat, and video calling via WebRTC.

## Architecture
- **Backend**: Node.js + Express serving static frontend files and REST API
- **Frontend**: Static HTML/CSS/JS files served by the Express server
- **Database**: MongoDB (optional — app runs with mock data if MongoDB is unavailable)
- **Real-time**: Socket.io for chat and WebRTC video signaling

## Project Structure
```
backend/          - Node.js/Express server
  server.js       - Entry point, serves frontend + API + Socket.io
  routes/         - auth.js, mentors.js, booking.js
  models/         - user.js, booking.js, message.js
  middleware/     - auth.js (JWT verification)
  data/           - mock data
frontend/         - Static frontend assets
  html/           - HTML pages (index, login, signup, dashboard, booking, chat, videocall)
  css/            - Stylesheets (global, auth, booking, chat)
js/               - Client-side JavaScript (main, login, signup, dashboard, booking, chat)
```

## Running the App
- Workflow: `Start application` → `cd backend && npm start`
- Runs on port 5000 (0.0.0.0)
- Root `/` redirects to `/html/index.html`
- JS files at root `js/` folder are served at `/js/`

## Environment Variables
- `PORT=5000` — server port
- `JWT_SECRET` — JWT signing secret
- `MONGO_URI` — MongoDB connection string (optional, uses mock data if unavailable)
- `NODE_ENV=development`

## Key Fixes Applied During Setup
1. Fixed model import paths (`/models/auth.js` → `../models/user.js`)
2. Fixed route filename mismatch (`bookings` → `booking`)
3. Changed server to listen on `0.0.0.0` for Replit proxy compatibility
4. Added root redirect from `/` to `/html/index.html`
5. Added `/js` static route to serve root-level JS folder
6. Fixed `script.js` reference to `main.js` in index.html
