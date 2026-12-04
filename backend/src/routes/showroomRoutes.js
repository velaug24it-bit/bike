const express = require('express');
const { getShowroomSettings, updateShowroomSettings } = require('../controllers/showroomController');
const { protectAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', getShowroomSettings);
router.put('/', protectAdmin, updateShowroomSettings);

module.exports = router;

