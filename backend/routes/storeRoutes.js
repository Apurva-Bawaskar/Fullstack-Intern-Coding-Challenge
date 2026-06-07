const express = require('express');
const router = express.Router();
const { getStoresForUser, submitOrUpdateRating } = require('../controllers/storeController');
const { protect, authorize } = require('../middleware/auth');

// Protect routes for normal users
router.use(protect);
router.use(authorize('user'));

router.get('/', getStoresForUser);
router.post('/:id/rate', submitOrUpdateRating);

module.exports = router;
