const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { isAuthenticated } = require('../middleware/authMiddleware');
const upload = require('../config/multer');

router.get('/', isAuthenticated, profileController.getProfile);
router.get('/edit', isAuthenticated, profileController.getEditProfile);
router.put('/', isAuthenticated, upload.single('avatar'), profileController.updateProfile);
router.put('/password', isAuthenticated, profileController.updatePassword);
router.get('/:id', isAuthenticated, profileController.getPublicProfile);

module.exports = router;
