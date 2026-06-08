const mongoose = require('mongoose');

// Disable buffering so queries fail immediately to mock fallback if MongoDB is not running
mongoose.set('bufferCommands', false);

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mentera', {
      serverSelectionTimeoutMS: 2000
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    process.env.USE_MOCK_DB = 'false';
  } catch (error) {
    console.error(`⚠️ MongoDB Connection Error: ${error.message}`);
    console.warn(`⚠️ Running in Mock/In-Memory Database Mode because local MongoDB is not running!`);
    process.env.USE_MOCK_DB = 'true';
  }
};

module.exports = connectDB;
