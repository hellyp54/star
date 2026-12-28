const router = require('express').Router();
const catalog = require('../controllers/starCatalog/starCatalog.controller');

router.get('/categories', catalog.categories);
router.get('/products', catalog.products);
router.get('/products/:slug', catalog.product);

module.exports = router;
