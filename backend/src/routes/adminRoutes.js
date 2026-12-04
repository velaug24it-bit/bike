const express = require('express');
const { body } = require('express-validator');
const { loginAdmin, getAdminProfile } = require('../controllers/adminController');
const { protectAdmin } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validateRequest,
  ],
  loginAdmin
);

router.get('/me', protectAdmin, getAdminProfile);

module.exports = router;

