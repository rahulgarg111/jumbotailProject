const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// POST /api/v1/product - Store product in catalog
router.post('/product', productController.createProduct);

// PUT /api/v1/product/meta-data - Update product metadata
router.put('/product/meta-data', productController.updateMetadata);

// GET /api/v1/search/product - Search products
router.get('/search/product', productController.searchProducts);

module.exports = router;
