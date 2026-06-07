const express = require('express');
const router = express.Router();
const { getOwnerDashboard } = require('../controllers/ownerController');
const { protect, authorize } = require('../middleware/auth');

// Protect owner routes
router.use(protect);
router.use(authorize('store_owner'));

router.get('/dashboard', getOwnerDashboard);

module.exports = router;
