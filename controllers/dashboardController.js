const Note = require('../models/Note');
const User = require('../models/User');

// GET /dashboard
exports.getDashboard = async (req, res) => {
  try {
    const userId = req.session.user.id;

    const [myNotes, publicNotes, totalNotes, user] = await Promise.all([
      Note.find({ author: userId }).sort({ createdAt: -1 }).limit(6).populate('author', 'name'),
      Note.find({ isPublic: true, author: { $ne: userId } }).sort({ createdAt: -1 }).limit(6).populate('author', 'name'),
      Note.countDocuments({ author: userId }),
      User.findById(userId)
    ]);

    const publicCount = await Note.countDocuments({ author: userId, isPublic: true });

    res.render('dashboard/index', {
      title: 'Dashboard',
      myNotes,
      publicNotes,
      stats: {
        totalNotes,
        publicNotes: publicCount,
        privateNotes: totalNotes - publicCount
      },
      user
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load dashboard.');
    res.redirect('/login');
  }
};
