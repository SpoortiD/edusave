# EduSave — Student Financial Education Website

> **Your Money, Your Future, Simplified.**

A full-stack student financial education platform built with **React + Vite + Tailwind CSS**, **Node.js + Express**, **MongoDB + Mongoose**, **JWT + bcrypt**, and **Google Gemini (`@google/genai`)**.

---

## Features

- **Landing Page & Student Finance Insights**: Public introduction and educational finance articles in INR (₹).
- **Student Authentication**: JWT-secured registration, login, profile updates, and password changes using bcrypt hashing.
- **Dashboard (PPT Slide 8 Layout)**: Welcome greeting, Total Income, Total Expenses, Available Balance, Daily Financial Tip with **Refresh Tip**, Month-wise Spending bar chart, and Upcoming Deadlines synced with personal Reminders.
- **Transactions & Budget Tracker**: Full CRUD for income and expenses in INR (₹) with search, category, type, and date filters.
- **Scholarship Finder**: Search and filter genuine scholarships (NSP, Karnataka SSP, DST INSPIRE, AICTE Pragati, Tata, Aditya Birla, HDFC, Reliance, Sitaram Jindal) by education level, academic year, course, location, amount, provider type, and status, plus bookmarks and official links.
- **Student Marketplace**: Buy and sell textbooks, electronics, furniture, notes, and student essentials. Includes buyer/seller payment confirmation, cancellation, refunds, and automatic synchronization to Transactions & Dashboard balances.
- **Personal Reminders (`Asia/Kolkata`)**: Manage Today's, Upcoming, and Past reminders synced directly with Dashboard Upcoming Deadlines.
- **Gemini AI Chatbot**: Backend-protected financial education assistant powered by `@google/genai`.

---

## Beginner Setup Guide (Windows PowerShell)

### 1. Configure Environment Variables
1. Open the `backend` folder.
2. Copy `.env.example` to `.env` (already prepared for local development, or run):
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
3. Open `backend\.env` and set:
   - `MONGO_URI` (default `mongodb://127.0.0.1:27017/edusave` for local MongoDB, or your MongoDB Atlas URI)
   - `JWT_SECRET` (any long random string)
   - `GEMINI_API_KEY` (your Google Gemini API key from Google AI Studio)

### 2. Install Dependencies (only needed once)
In PowerShell from the `edusave` folder:
```powershell
cd backend; npm install
cd ..\frontend; npm install
```

### 3. Start Backend Server (Terminal 1)
Make sure MongoDB is running, then run:
```powershell
cd "d:\notes\sem 5\mini project\project\edusave\backend"
npm run dev
```
You should see: `MongoDB connected` and `EduSave server running on http://localhost:5000`.

### 4. Start Frontend Server (Terminal 2)
Open a second PowerShell window and run:
```powershell
cd "d:\notes\sem 5\mini project\project\edusave\frontend"
npm run dev
```
Open **http://localhost:5173** in your browser.
