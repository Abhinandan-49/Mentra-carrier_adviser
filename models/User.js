const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String
  },
  firebaseUid: {
    type: String,
    sparse: true
  },
  progress: {
    type: Number,
    default: 0
  },
  interests: [{
    type: String
  }],
  careerPath: {
    type: String,
    default: ""
  },
  quizResult: {
    topCareers: [String],
    recommendedCourses: [String],
    completedAt: Date
  },
  completedCourses: [{
    name: String,
    status: {
      type: String,
      enum: ['Completed', 'In Progress'],
      default: 'In Progress'
    },
    certificateUrl: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', UserSchema);
