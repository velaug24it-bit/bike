const express = require('express');
const { body } = require('express-validator');
const {
  createEnquiry,
  getEnquiries,
  updateEnquiryStatus,
} = require('../controllers/enquiryController');
const { protectAdmin } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  [
    body('customerName').trim().notEmpty().withMessage('Your name is required'),
    body('phone')
      .trim()
      .notEmpty()
      .withMessage('Phone number is required')
      .isLength({ min: 7, max: 20 })
      .withMessage('Please enter a valid phone number'),
    validateRequest,
  ],
  createEnquiry
);

router.get('/', protectAdmin, getEnquiries);
router.put(
  '/:id',
  protectAdmin,
  [
    body('status').isIn(['new', 'contacted', 'closed']).withMessage('Invalid status'),
    validateRequest,
  ],
  updateEnquiryStatus
);

module.exports = router;

