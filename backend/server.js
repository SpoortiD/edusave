const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');

dotenv.config();
process.env.TZ = process.env.TZ || 'Asia/Kolkata';

const connectDB = require('./config/db');
const { seedDatabaseIfEmpty } = require('./utils/seedData');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const scholarshipRoutes = require('./routes/scholarshipRoutes');
const marketplaceRoutes = require('./routes/marketplaceRoutes');
const reminderRoutes = require('./routes/reminderRoutes');
const tipRoutes = require('./routes/tipRoutes');
const blogRoutes = require('./routes/blogRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'EduSave backend is running',
    timezone: process.env.TZ || 'Asia/Kolkata',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/scholarships', scholarshipRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/tips', tipRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/chatbot', chatbotRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await seedDatabaseIfEmpty();
    app.listen(PORT, () => {
      console.log(`EduSave server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
