📚 Library Room Booker & Learning Rewards System

An integrated management platform combining real-time study room reservation with dynamic QR verification, online book loans, and a gamified learning reward point system.


## 💻 Tech Stack

- **Frontend:** Vue.js, Vite, Pinia
- **Backend:** Node.js, Express.js, Socket.io
- **Database:** PostgreSQL (Supabase)
## 🚀 Quick Setup Guide

1. **Clone the Repository:**
   ```bash
   git clone [https://github.com/mny19708-create/library-SPD4.git](https://github.com/mny19708-create/library-SPD4.git)
   cd library-SPD4
Install Dependencies:  npm install
Environment Setup:
Create a .env file based on .env.example and set up database credentials.
Run Development Server:npm run dev

### Populate the Subject Archive

To populate the Subject Archive dropdown with English coding-book titles and
programming subjects, run `backend/db/seed-coding-book-categories.sql` against
your PostgreSQL database (for example, in the Supabase SQL Editor). Refresh the
Manage Ebooks page after running the script. It is safe to run more than once
and will not add duplicate category names.

## 👥 Project Team

| Name | Role | Primary Responsibilities |
| :--- | :--- | :--- |
| **Va Many** | Project Manager | Project Planning, Task Allocation, Architecture Setup, & Team Coordination |
| **Pov Rotha** | Backend & AI Engineer | Backend API Development, Database Integration, & AI Features Implementation |
| **Sot Mouchheng** | Backend & AI Engineer | Backend Logic, Database Schema, & AI Model Integration |
| **Ven Sreyleak** | Frontend Developer | User Interface Design, Vue.js Development, & Component Integration |
| **Soy Long** | QA & DevOps | Quality Assurance, Software Testing, Bug Tracking, & CI/CD Deployment |
