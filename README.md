# RUET Connect – Frontend

RUET Connect is a web-based platform designed to connect RUET alumni, current students, and faculty members through a unified digital ecosystem. This repository contains the frontend of the application, responsible for user interaction, UI rendering, and client-side logic.

## Features
- Role-based user interface (Students, Alumni, Teachers)
- Authentication and authorization views
- Profile management
- Posts, announcements, and community interactions
- Responsive and user-friendly design

## Tech Stack
- Frontend Framework: React (Vite)
- Styling: CSS / Tailwind / Bootstrap
- HTTP Client: Axios / Fetch API
- Environment Management: .env

## Project Structure
src/
 ├── components/
 ├── pages/
 ├── services/
 ├── assets/
 └── App.jsx

## Setup Instructions (Local Development)

1. Clone the repository:
   git clone https://github.com/rifat189/ruet_connect_frontend.git
   cd ruet_connect_frontend

2. Install dependencies:
   npm install

3. Configure environment variables:
   Create a .env file and add:
   VITE_API_URL=http://localhost:5000

4. Run the development server:
   npm run dev

5. Open in browser:
   http://localhost:5173

## Backend Integration
Backend repository:
https://github.com/rifat189/ruet_connect_backend

## Future Improvements
- Real-time messaging
- Alumni–student mentorship system
- Event management
- Career and internship portal

## Author
Saidul Islam Rifat  
Department of Computer Science & Engineering  
Rajshahi University of Engineering & Technology (RUET)
