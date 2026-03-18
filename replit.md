# GuruSetu — AI-Powered Mentor-Mentee Platform

## Overview
GuruSetu is a demonstration platform for a modern mentor-mentee experience. Two clear paths from the landing page — one for mentees, one for mentors. No login required. AI-powered via Groq.

## Architecture
- **Backend**: Node.js + Express (port 5000, 0.0.0.0)
- **Frontend**: Static HTML/CSS/JS served by Express
- **AI**: Groq API (llama-3.1-8b-instant) via `/api/ai/*` routes
- **Storage**: localStorage for demo state (progress, goal, roadmap)
- **Real-time**: Socket.io for chat and WebRTC signaling

## Pages

| Page | URL | Description |
|------|-----|-------------|
| Landing | `/html/index.html` | Animated hero, two paths (mentee/mentor), features, mentors |
| Mentee Flow | `/html/mentee.html` | 3-step: goal pick → AI matching → roadmap + chat |
| Mentee Dashboard | `/html/mentee-dashboard.html` | Progress ring, week tracker, skills, PoW profile, AI chat |
| Mentor Portal | `/html/mentor.html` | Profile, pathways, students, async feedback |

## Key Features Built
1. **Goal-Based Matching** — Mentee picks goal, AI matches best mentor + generates roadmap
2. **Structured Pathways** — 4-week tracks with milestones, tasks, check-ins
3. **Progress Dashboard** — Animated ring, week cards, skill bars, task completion
4. **Async Feedback** — Mentor feedback composer, voice note UI, submission queue
5. **AI Mentor Assistant** — GuruBot via Groq (chat, roadmap generation, mentor matching)
6. **Proof-of-Work Profiles** — Unlockable certificates, showcases, mentor reviews

## File Structure
```
backend/
  server.js          - Main server (0.0.0.0:5000)
  routes/
    auth.js          - Auth endpoints
    mentors.js       - Mentor endpoints
    booking.js       - Booking endpoints
    ai.js            - Groq AI endpoints (/chat, /roadmap, /mentor-match)
  models/
    user.js, booking.js, message.js
frontend/
  html/
    index.html       - Landing page (redesigned)
    mentee.html      - Mentee 3-step flow
    mentee-dashboard.html - Progress dashboard
    mentor.html      - Mentor portal
  css/
    landing.css, mentee.css, dashboard.css, mentor.css, global.css
js/
  landing.js         - Particle canvas, scroll animations, 3D tilt
  mentee.js          - Goal selection, AI flow, roadmap rendering, AI chat
  mentee-dashboard.js - Dashboard data, progress tracking, AI chat
  mentor.js          - Tab navigation, pathway creation, student/feedback UI
```

## Environment Variables
- `PORT=5000` — server port
- `GROQ_API_KEY` — Groq AI API key (secret)
- `JWT_SECRET` — JWT signing secret
- `MONGO_URI` — MongoDB (optional, falls back to mock data)
- `NODE_ENV=development`

## Design System
- Dark theme: `#07071a` background
- Primary: `#7c3aed` (purple)
- Accent: `#06b6d4` (cyan)
- Fonts: Outfit (headings), Inter (body)
- Animated particle canvas background on landing
- 3D tilt effects on cards
- Scroll-reveal animations
- CSS gradient animations

## Workflow
- `Start application`: `cd backend && npm start`
- Port: 5000 (webview)
