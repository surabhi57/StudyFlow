const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Disable command buffering so Mongoose never hangs for 10s if MongoDB is not running
    mongoose.set('bufferCommands', false);

    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/studyflow', {
      serverSelectionTimeoutMS: 2000
    });
    console.log(`[MongoDB Connected]: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.warn(`[MongoDB Warning]: Local MongoDB instance not detected on port 27017.`);
    console.warn(`[StudyFlow Engine]: Operating seamlessly in StudyFlow Fallback Data Mode.`);
  }
};

module.exports = connectDB;
