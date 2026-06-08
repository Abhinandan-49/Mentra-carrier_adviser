const User = require('../models/User');
const Otp = require('../models/Otp');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

// In-memory mock users list for mock mode fallback
const mockUsers = [
  { _id: 'mock-u1', name: 'Abhinandan', email: 'abhinandan@gmail.com', progress: 50 },
  { _id: 'mock-u2', name: 'Student Account', email: 'student@gmail.com', progress: 20 },
  { _id: 'mock-u3', name: 'Guest User', email: 'guest@gmail.com', progress: 0 }
];

// In-memory mock OTP store for mock mode fallback
const mockOtps = new Map();

// Helper to generate 6-digit numeric OTP
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Helper to send OTP email
const sendOtpEmail = async (email, otp) => {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;
  const emailService = process.env.EMAIL_SERVICE || 'gmail';

  if (!emailUser || !emailPass) {
    console.log(`\n==============================================`);
    console.log(`[SMTP Not Configured] OTP for ${email} is: ${otp}`);
    console.log(`==============================================\n`);
    return { sent: false, info: 'SMTP Credentials missing in .env. OTP printed to server console.' };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: emailService,
      auth: {
        user: emailUser,
        pass: emailPass
      }
    });

    const mailOptions = {
      from: `"MentEra" <${emailUser}>`,
      to: email,
      subject: 'MentEra - Verify Your Gmail Address',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ccc; border-radius: 10px; background-color: #f9f9f9;">
          <h2 style="color: #3b82f6; text-align: center;">Welcome to MentEra</h2>
          <p>Hi there,</p>
          <p>Please use the following One-Time Password (OTP) to verify your Gmail address. This code is valid for 5 minutes:</p>
          <div style="text-align: center; margin: 30px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1e3a8a; background: #e0f2fe; padding: 10px 20px; border-radius: 5px; border: 1px dashed #3b82f6;">${otp}</span>
          </div>
          <p>If you did not request this, please ignore this email.</p>
          <p style="color: #555; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 10px; text-align: center;">&copy; 2025 MentEra. All rights reserved.</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`OTP Email sent successfully to ${email}. MessageId: ${info.messageId}`);
    return { sent: true, info };
  } catch (error) {
    console.error('Nodemailer sendMail failed:', error.message);
    // Fallback: log to console so developer is not blocked
    console.log(`\n==============================================`);
    console.log(`[Email Sending Failed] OTP for ${email} is: ${otp}`);
    console.log(`==============================================\n`);
    return { sent: false, error: error.message };
  }
};

// Register a new user locally (Legacy)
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

// Login user locally (Legacy)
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

// Check if email is correct/registered
exports.checkEmail = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const emailClean = email.trim().toLowerCase();

    // Check Mock DB
    if (process.env.USE_MOCK_DB === 'true') {
      const user = mockUsers.find(u => u.email === emailClean);
      if (user) {
        return res.json({
          success: true,
          user
        });
      } else {
        return res.status(404).json({
          success: false,
          message: `Email "${emailClean}" is not registered. Click 'Create account' to register it.`
        });
      }
    }

    // Check MongoDB
    const user = await User.findOne({ email: emailClean });
    if (user) {
      res.json({
        success: true,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          progress: user.progress
        }
      });
    } else {
      res.status(404).json({
        success: false,
        message: `Email "${emailClean}" is not registered. Click 'Create account' to register it.`
      });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error checking email', error: error.message });
  }
};

// Create a new passwordless user (Legacy/Fallback)
exports.registerPasswordless = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }

    const emailClean = email.trim().toLowerCase();

    // Mock DB registration
    if (process.env.USE_MOCK_DB === 'true') {
      let existing = mockUsers.find(u => u.email === emailClean);
      if (existing) {
        return res.status(400).json({ message: 'User already exists' });
      }
      const newUser = {
        _id: `mock-u-${Date.now()}`,
        name,
        email: emailClean,
        progress: 0
      };
      mockUsers.push(newUser);
      return res.status(201).json({ success: true, user: newUser });
    }

    // MongoDB registration
    let user = await User.findOne({ email: emailClean });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    user = new User({
      name,
      email: emailClean
    });

    await user.save();
    res.status(201).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        progress: user.progress
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error registering user', error: error.message });
  }
};

// Send OTP to Gmail
exports.sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const emailClean = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@gmail\.com$/;
    if (!emailRegex.test(emailClean)) {
      return res.status(400).json({ message: 'Please enter a valid Gmail address (@gmail.com).' });
    }

    const otp = generateOtp();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

    // Store the OTP
    if (process.env.USE_MOCK_DB === 'true') {
      mockOtps.set(emailClean, { otp, expires: expiresAt });
    } else {
      // Upsert OTP in Mongo
      await Otp.findOneAndUpdate(
        { email: emailClean },
        { otp, createdAt: new Date() },
        { upsert: true, new: true }
      );
    }

    // Send email
    const mailResult = await sendOtpEmail(emailClean, otp);

    const responsePayload = {
      success: true,
      message: mailResult.sent 
        ? 'OTP sent successfully to your Gmail address.'
        : 'OTP generated. Note: SMTP not configured, code printed to server console.'
    };

    // Expose OTP in non-production environments to allow convenient testing/verification
    if (process.env.NODE_ENV !== 'production' || !mailResult.sent) {
      responsePayload.devOtp = otp;
    }

    res.json(responsePayload);
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ message: 'Server error sending OTP', error: error.message });
  }
};

// Verify OTP & Signin/Signup
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp, name, isSignup } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required' });
    }

    const emailClean = email.trim().toLowerCase();
    let savedOtpData = null;

    // Retrieve OTP
    if (process.env.USE_MOCK_DB === 'true') {
      const stored = mockOtps.get(emailClean);
      if (stored && stored.expires > Date.now()) {
        savedOtpData = stored.otp;
      }
    } else {
      const stored = await Otp.findOne({ email: emailClean });
      if (stored) {
        savedOtpData = stored.otp;
      }
    }

    if (!savedOtpData || savedOtpData !== otp.trim()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP code.' });
    }

    // OTP verified, remove it
    if (process.env.USE_MOCK_DB === 'true') {
      mockOtps.delete(emailClean);
    } else {
      await Otp.deleteOne({ email: emailClean });
    }

    let user;

    if (isSignup) {
      // Registration Flow
      if (!name) {
        return res.status(400).json({ message: 'Name is required for registration' });
      }

      // Check existence
      if (process.env.USE_MOCK_DB === 'true') {
        const existing = mockUsers.find(u => u.email === emailClean);
        if (existing) {
          return res.status(400).json({ message: 'User already exists' });
        }
        user = {
          _id: `mock-u-${Date.now()}`,
          name,
          email: emailClean,
          progress: 0
        };
        mockUsers.push(user);
      } else {
        const existing = await User.findOne({ email: emailClean });
        if (existing) {
          return res.status(400).json({ message: 'User already exists' });
        }

        user = new User({
          name,
          email: emailClean
        });
        await user.save();
      }
    } else {
      // Login Flow
      if (process.env.USE_MOCK_DB === 'true') {
        user = mockUsers.find(u => u.email === emailClean);
      } else {
        user = await User.findOne({ email: emailClean });
      }

      if (!user) {
        return res.status(404).json({ message: 'User not registered. Please register first.' });
      }
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id || user.id },
      process.env.JWT_SECRET || 'sih_mentera_secret_key_12345',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        progress: user.progress || 0
      }
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ message: 'Server error verifying OTP', error: error.message });
  }
};
