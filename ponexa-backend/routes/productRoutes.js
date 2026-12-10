const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Perhatikan: /compare harus diletakkan SEBELUM /:idOrSlug agar kata "compare" tidak terbaca sebagai slug
router.get('/compare', productController.compareProducts);
router.get('/', productController.getAllProducts);
router.get('/:idOrSlug', productController.getProductDetail);

module.exports = router;