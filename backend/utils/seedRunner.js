const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/db');
const { seedDatabaseIfEmpty } = require('./seedData');

(async () => {
  try {
    await connectDB();
    await seedDatabaseIfEmpty();
    console.log('Seed completed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
})();
