const express = require('express');
const router = express.Router();
const matchController = require('../controllers/matchController');
const validation = require('../middleware/validation');

// Match foundation based on preferences
router.post('/', validation.validateMatchRequest, matchController.findMatches);

// Get match by existing shade
router.post('/shade', validation.validateShadeMatchRequest, matchController.findMatchesByShade);

// Get match statistics
router.get('/stats', matchController.getMatchStats);

module.exports = router;