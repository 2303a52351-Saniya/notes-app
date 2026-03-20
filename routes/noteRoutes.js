const express = require('express');
const router = express.Router();
const noteController = require('../controllers/noteController');
const { isAuthenticated } = require('../middleware/authMiddleware');
const upload = require('../config/multer');

router.get('/', isAuthenticated, noteController.getAllNotes);
router.get('/new', isAuthenticated, noteController.getNewNote);
router.post('/', isAuthenticated, upload.single('file'), noteController.createNote);
router.get('/:id', isAuthenticated, noteController.getNote);
router.get('/:id/edit', isAuthenticated, noteController.getEditNote);
router.put('/:id', isAuthenticated, upload.single('file'), noteController.updateNote);
router.delete('/:id', isAuthenticated, noteController.deleteNote);

module.exports = router;
