const mongoose = require('mongoose');

const CollegeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  courses: [{
    type: String
  }],
  location: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  website: {
    type: String
  },
  phone: {
    type: String
  },
  email: {
    type: String
  },
  image: {
    type: String,
    default: "https://placehold.co/600x400/1e293b/94a3b8?text=College"
  },
  coordinates: {
    latitude: {
      type: Number
    },
    longitude: {
      type: Number
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('College', CollegeSchema);
