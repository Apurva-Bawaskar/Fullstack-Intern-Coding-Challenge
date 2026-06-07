const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  addUser,
  addStore,
  getStores,
  getUsers,
  getAllUsers
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// Protect all admin routes
router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard-stats', getDashboardStats);
router.post('/users', addUser);
router.post('/stores', addStore);
router.get('/stores', getStores);
router.get('/users', getUsers);
router.get('/all-users', getAllUsers);

module.exports = router;
