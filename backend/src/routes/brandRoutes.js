const express = require('express');
const { body } = require('express-validator');
const {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
} = require('../controllers/brandController');
const { protectAdmin } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.get('/', getBrands);
router.get('/:id', getBrandById);

router.post(
  '/',
  protectAdmin,
  [
    body('name').trim().notEmpty().withMessage('Brand name is required'),
    validateRequest,
  ],
  createBrand
);

router.put('/:id', protectAdmin, updateBrand);
router.delete('/:id', protectAdmin, deleteBrand);

module.exports = router;

