const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register a new user locally
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please enter all fields' });
    }

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({
      name,
      email,
      password: hashedPassword
    });

    await user.save();

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || 'sih_mentera_secret_key_12345',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        progress: user.progress
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
};

// Login user locally
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter all fields' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check if password exists (could be a Google auth only account)
    if (!user.password) {
      return res.status(400).json({ message: 'This account uses Google Sign-In. Please sign in with Google.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || 'sih_mentera_secret_key_12345',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        progress: user.progress
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

// Sync Firebase authentication with MongoDB (Google Sign-In)
exports.firebaseSync = async (req, res) => {
  try {
    const { email, name, firebaseUid } = req.body;

    if (!email || !firebaseUid) {
      return res.status(400).json({ message: 'Email and Firebase UID are required' });
    }

    let user = await User.findOne({ email });

    if (user) {
      // User exists, update firebaseUid if not set
      if (!user.firebaseUid) {
        user.firebaseUid = firebaseUid;
        await user.save();
      }
    } else {
      // Create new user linked with Firebase UID
      user = new User({
        name: name || email.split('@')[0],
        email,
        firebaseUid
      });
      await user.save();
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || 'sih_mentera_secret_key_12345',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        progress: user.progress,
        careerPath: user.careerPath,
        interests: user.interests,
        completedCourses: user.completedCourses
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error syncing Firebase user', error: error.message });
  }
};

// Get current user profile info
exports.getProfile = async (req, res) => {
  try {
    // req.user.id is set by auth middleware
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching profile', error: error.message });
  }
};

// Update user profile info & progress
exports.updateProfile = async (req, res) => {
  try {
    const { progress, interests, careerPath, completedCourses, quizResult } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (progress !== undefined) user.progress = progress;
    if (interests !== undefined) user.interests = interests;
    if (careerPath !== undefined) user.careerPath = careerPath;
    if (completedCourses !== undefined) user.completedCourses = completedCourses;
    if (quizResult !== undefined) user.quizResult = quizResult;

    await user.save();
    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        progress: user.progress,
        interests: user.interests,
        careerPath: user.careerPath,
        completedCourses: user.completedCourses,
        quizResult: user.quizResult
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error updating profile', error: error.message });
  }
};
