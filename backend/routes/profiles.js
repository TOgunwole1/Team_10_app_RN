const express = require('express');
const ctrl = require('../controllers/profileController');
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/:userId', ctrl.getProfile);
router.put('/', requireAuth, ctrl.updateProfile);
router.post('/avatar', requireAuth, upload.single('avatar'), ctrl.uploadAvatar);

module.exports = router;
