# EduSave — Student Financial Education Website

> **Your Money, Your Future, Simplified.**

EduSave is a web-based student financial management application designed to help students manage their money effectively. It allows students to track income and expenses, manage budgets, discover scholarships, set reminders, and explore a student marketplace. It also provides AI-powered financial assistance using Google Gemini.

---

## 🛠️ Technologies Used

- **Frontend:** React, JavaScript, Vite
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **AI Integration:** Google Gemini API

---

## Features

- **Landing Page & Student Finance Insights**: Public introduction and educational finance articles in INR (₹).
- **Student Authentication**: JWT-secured registration, login, profile updates, and password changes using bcrypt hashing.
- **Dashboard**: Welcome greeting, Total Income, Total Expenses, Available Balance, Daily Financial Tip with **Refresh Tip**, Month-wise Spending bar chart, and Upcoming Deadlines synced with personal Reminders.
- **Transactions & Budget Tracker**: Full CRUD for income and expenses in INR (₹) with search, category, type, and date filters.
- **Scholarship Finder**: Search and filter genuine scholarships (NSP, Karnataka SSP, DST INSPIRE, AICTE Pragati, Tata, Aditya Birla, HDFC, Reliance, Sitaram Jindal) by education level, academic year, course, location, amount, provider type, and status, plus bookmarks and official links.
- **Student Marketplace**: Buy and sell textbooks, electronics, furniture, notes, and student essentials. Includes buyer/seller payment confirmation, cancellation, refunds, and automatic synchronization to Transactions & Dashboard balances.
- **Personal Reminders**: Manage Today's, Upcoming, and Past reminders synced directly with Dashboard Upcoming Deadlines.
- **Gemini AI Chatbot**: AI-powered financial education assistant using Google's Gemini API (gemini-3.5-flash-lite).

---

## ⚙️ Installation and Setup

1. Configure the required environment variables in the backend `.env` file (`.env.example`):
   ```
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   GEMINI_API_KEY=your_gemini_api_key
   ```
   Add only the variables required by your backend code.

2. Install backend dependencies:
   ```
   cd backend
   npm install
   ```

3. Start the backend server:
   ```
   npm run dev
   ```

4. Open a new terminal, navigate to the frontend folder, install dependencies, and start the application:
   ```
   cd frontend
   npm install
   npm run dev
   ```
   Open the local URL displayed in the terminal.

Domain: FinTech and Education






















# EduSave – Student Financial Management System

## 📌 Project Overview

EduSave is a web-based student financial management application designed to help students manage their money effectively. It allows students to track income and expenses, manage budgets, discover scholarships, set reminders, and explore a student marketplace. It also provides AI-powered financial assistance using Google Gemini.

## ✨ Key Features

- Student registration and login.
- Dashboard with transaction summaries and monthly spending charts.
- Income and expense tracking.
- Daily financial tips for saving and investment awareness.
- AI-powered financial assistant chatbot.
- Scholarship search with eligibility and deadline details.
- Reminders for exams, interviews, and important deadlines.
- Student marketplace to buy and sell products.
- Order, sales, and payment status tracking.





## 🔮 Future Enhancements

- Real-time financial news and updates.
- Improved scholarship discovery and filtering.
- Enhanced financial insights and personalized recommendations.
- Secure online payments in the marketplace.

**Project Type:** Web-Based Student Financial Management System  
**Domain:** FinTech and Education
