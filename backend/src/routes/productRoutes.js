const express = require('express');
const { body } = require('express-validator');
const {
  getProducts,
  getProductsByBrand,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protectAdmin } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.get('/', getProducts);
router.get('/brand/:brandId', getProductsByBrand);
router.get('/:id', getProductById);

router.post(
  '/',
  protectAdmin,
  [
    body('brandId').notEmpty().withMessage('brandId is required'),
    body('modelName').trim().notEmpty().withMessage('modelName is required'),
    validateRequest,
  ],
  createProduct
);

router.put('/:id', protectAdmin, updateProduct);
router.delete('/:id', protectAdmin, deleteProduct);

module.exports = router;

