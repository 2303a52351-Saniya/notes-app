const User = require('../models/User');
const Note = require('../models/Note');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// GET /profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    const notesCount = await Note.countDocuments({ author: user._id });
    const publicNotesCount = await Note.countDocuments({ author: user._id, isPublic: true });
    const recentNotes = await Note.find({ author: user._id }).sort({ createdAt: -1 }).limit(5);

    res.render('profile/index', {
      title: 'My Profile',
      profileUser: user,
      stats: { notesCount, publicNotesCount },
      recentNotes
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load profile.');
    res.redirect('/dashboard');
  }
};

// GET /profile/edit
exports.getEditProfile = async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    res.render('profile/edit', { title: 'Edit Profile', profileUser: user });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load profile editor.');
    res.redirect('/profile');
  }
};

// PUT /profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, bio } = req.body;
    const user = await User.findById(req.session.user.id);

    if (!name || name.trim().length < 2) {
      req.flash('error', 'Name must be at least 2 characters.');
      return res.redirect('/profile/edit');
    }

    user.name = name.trim();
    user.bio = bio ? bio.trim() : '';

    if (req.file) {
      // Delete old avatar
      if (user.avatar) {
        const oldPath = path.join(__dirname, '../public/uploads', user.avatar);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      user.avatar = req.file.filename;
    }

    await user.save();

    // Update session
    req.session.user.name = user.name;

    req.flash('success', 'Profile updated successfully!');
    res.redirect('/profile');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to update profile.');
    res.redirect('/profile/edit');
  }
};

// PUT /profile/password
exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const user = await User.findById(req.session.user.id);

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      req.flash('error', 'Current password is incorrect.');
      return res.redirect('/profile/edit');
    }

    if (newPassword !== confirmPassword) {
      req.flash('error', 'New passwords do not match.');
      return res.redirect('/profile/edit');
    }

    if (newPassword.length < 6) {
      req.flash('error', 'New password must be at least 6 characters.');
      return res.redirect('/profile/edit');
    }

    user.password = newPassword;
    await user.save();

    req.flash('success', 'Password changed successfully!');
    res.redirect('/profile');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to update password.');
    res.redirect('/profile/edit');
  }
};

// GET /profile/:id - View any public profile
exports.getPublicProfile = async (req, res) => {
  try {
    const profileUser = await User.findById(req.params.id);
    if (!profileUser) {
      req.flash('error', 'User not found.');
      return res.redirect('/dashboard');
    }

    const publicNotes = await Note.find({ author: profileUser._id, isPublic: true }).sort({ createdAt: -1 });

    res.render('profile/public', {
      title: `${profileUser.name}'s Profile`,
      profileUser,
      publicNotes
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load profile.');
    res.redirect('/dashboard');
  }
};
