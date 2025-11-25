const express = require('express');
const router = express.Router();
const brandController = require('../controllers/brandController');
const auth = require('../middleware/auth');

// Public routes
router.post('/register', brandController.register);
router.post('/login', brandController.login);

// Protected routes
router.use(auth.authenticateToken);

router.get('/dashboard', brandController.getDashboard);
router.get('/products', brandController.getProducts);
router.post('/products', brandController.addProduct);
router.put('/products/:id', brandController.updateProduct);
router.delete('/products/:id', brandController.deleteProduct);

router.get('/analytics', brandController.getAnalytics);
router.post('/upgrade', brandController.upgradeSubscription);

module.exports = router;