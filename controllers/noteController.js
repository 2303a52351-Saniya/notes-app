const Note = require('../models/Note');
const fs = require('fs');
const path = require('path');

// GET /notes - All notes (my + public)
exports.getAllNotes = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const { search, subject, filter } = req.query;

    let query = {};

    if (filter === 'mine') {
      query.author = userId;
    } else if (filter === 'public') {
      query.isPublic = true;
    } else {
      query = { $or: [{ author: userId }, { isPublic: true }] };
    }

    if (search) {
      query.$and = [
        { $or: [{ title: new RegExp(search, 'i') }, { description: new RegExp(search, 'i') }, { tags: new RegExp(search, 'i') }] }
      ];
    }

    if (subject) {
      query.subject = new RegExp(subject, 'i');
    }

    const notes = await Note.find(query).sort({ createdAt: -1 }).populate('author', 'name email');
    const subjects = await Note.distinct('subject');

    res.render('notes/index', {
      title: 'All Notes',
      notes,
      subjects,
      search: search || '',
      currentSubject: subject || '',
      currentFilter: filter || 'all'
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load notes.');
    res.redirect('/dashboard');
  }
};

// GET /notes/new
exports.getNewNote = (req, res) => {
  res.render('notes/new', { title: 'Upload Note' });
};

// POST /notes
exports.createNote = async (req, res) => {
  try {
    const { title, description, subject, tags, isPublic } = req.body;

    if (!title) {
      req.flash('error', 'Title is required.');
      return res.redirect('/notes/new');
    }

    const noteData = {
      title,
      description: description || '',
      subject: subject || 'General',
      tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      isPublic: isPublic === 'on',
      author: req.session.user.id
    };

    if (req.file) {
      noteData.file = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: `/uploads/${req.file.filename}`
      };
    }

    await Note.create(noteData);
    req.flash('success', 'Note uploaded successfully!');
    res.redirect('/notes');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to create note.');
    res.redirect('/notes/new');
  }
};

// GET /notes/:id
exports.getNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id).populate('author', 'name email bio');
    if (!note) {
      req.flash('error', 'Note not found.');
      return res.redirect('/notes');
    }

    const userId = req.session.user.id;
    const isOwner = note.author._id.toString() === userId;

    if (!note.isPublic && !isOwner) {
      req.flash('error', 'You do not have access to this note.');
      return res.redirect('/notes');
    }

    // Increment view count (only if not the author)
    if (!isOwner) {
      note.views += 1;
      await note.save();
    }

    res.render('notes/show', { title: note.title, note, isOwner });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load note.');
    res.redirect('/notes');
  }
};

// GET /notes/:id/edit
exports.getEditNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      req.flash('error', 'Note not found.');
      return res.redirect('/notes');
    }

    if (note.author.toString() !== req.session.user.id) {
      req.flash('error', 'Unauthorized action.');
      return res.redirect('/notes');
    }

    res.render('notes/edit', { title: 'Edit Note', note });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to load note for editing.');
    res.redirect('/notes');
  }
};

// PUT /notes/:id
exports.updateNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      req.flash('error', 'Note not found.');
      return res.redirect('/notes');
    }

    if (note.author.toString() !== req.session.user.id) {
      req.flash('error', 'Unauthorized action.');
      return res.redirect('/notes');
    }

    const { title, description, subject, tags, isPublic } = req.body;

    note.title = title;
    note.description = description || '';
    note.subject = subject || 'General';
    note.tags = tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [];
    note.isPublic = isPublic === 'on';

    // Handle new file upload
    if (req.file) {
      // Delete old file if exists
      if (note.file && note.file.filename) {
        const oldPath = path.join(__dirname, '../public/uploads', note.file.filename);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      note.file = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: `/uploads/${req.file.filename}`
      };
    }

    await note.save();
    req.flash('success', 'Note updated successfully!');
    res.redirect(`/notes/${note._id}`);
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to update note.');
    res.redirect(`/notes/${req.params.id}/edit`);
  }
};

// DELETE /notes/:id
exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      req.flash('error', 'Note not found.');
      return res.redirect('/notes');
    }

    if (note.author.toString() !== req.session.user.id) {
      req.flash('error', 'Unauthorized action.');
      return res.redirect('/notes');
    }

    // Delete associated file
    if (note.file && note.file.filename) {
      const filePath = path.join(__dirname, '../public/uploads', note.file.filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await Note.findByIdAndDelete(req.params.id);
    req.flash('success', 'Note deleted successfully.');
    res.redirect('/notes');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to delete note.');
    res.redirect('/notes');
  }
};
