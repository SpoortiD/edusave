const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    educationLevel: user.educationLevel || '',
    course: user.course || '',
    academicYear: user.academicYear || '',
    institution: user.institution || '',
    state: user.state || '',
    createdAt: user.createdAt,
  };
}

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !name.trim()) {
      res.status(400);
      throw new Error('Student name is required.');
    }
    if (!email || !EMAIL_REGEX.test(email.trim())) {
      res.status(400);
      throw new Error('Please enter a valid email address.');
    }
    if (!password || password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters long.');
    }
    if (password !== confirmPassword) {
      res.status(400);
      throw new Error('Passwords do not match.');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      res.status(409);
      throw new Error('An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
    });

    const token = signToken(user._id);
    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !EMAIL_REGEX.test(email.trim())) {
      res.status(400);
      throw new Error('Please enter a valid email address.');
    }
    if (!password) {
      res.status(400);
      throw new Error('Password is required.');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      res.status(401);
      throw new Error('Invalid email or password.');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401);
      throw new Error('Invalid email or password.');
    }

    const token = signToken(user._id);
    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout
const logout = async (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
};

// GET /api/auth/profile
const getProfile = async (req, res) => {
  res.json({
    success: true,
    user: serializeUser(req.user),
  });
};

// PUT /api/auth/profile
const updateProfile = async (req, res, next) => {
  try {
    const { name, educationLevel, course, academicYear, institution, state } = req.body;

    if (name !== undefined && (!name.trim() || name.trim().length < 2)) {
      res.status(400);
      throw new Error('Student name must be at least 2 characters.');
    }

    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (educationLevel !== undefined) updates.educationLevel = String(educationLevel).trim();
    if (course !== undefined) updates.course = String(course).trim();
    if (academicYear !== undefined) updates.academicYear = String(academicYear).trim();
    if (institution !== undefined) updates.institution = String(institution).trim();
    if (state !== undefined) updates.state = String(state).trim();

    const updated = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: serializeUser(updated),
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/auth/change-password
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmNewPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400);
      throw new Error('Current password and new password are required.');
    }
    if (newPassword.length < 6) {
      res.status(400);
      throw new Error('New password must be at least 6 characters long.');
    }
    if (newPassword !== confirmNewPassword) {
      res.status(400);
      throw new Error('New passwords do not match.');
    }

    const user = await User.findById(req.user._id).select('+passwordHash');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      res.status(400);
      throw new Error('Current password is incorrect.');
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  logout,
  getProfile,
  updateProfile,
  changePassword,
};
