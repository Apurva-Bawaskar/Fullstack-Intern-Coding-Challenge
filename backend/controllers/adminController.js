const bcrypt = require('bcryptjs');
const { User, Store, Rating } = require('../models');
const sequelize = require('../config/db');
const { Op } = require('sequelize');
const {
  validatePassword,
  validateEmail,
  validateName,
  validateAddress
} = require('../utils/validate');

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/dashboard-stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();

    res.json({
      totalUsers,
      totalStores,
      totalRatings
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Server error fetching stats' });
  }
};

// @desc    Add new User (Normal or Admin)
// @route   POST /api/admin/users
// @access  Private/Admin
const addUser = async (req, res) => {
  try {
    const { name, email, address, password, role } = req.body;

    if (!name || !email || !address || !password || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!['admin', 'user'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Can only add normal users or admins' });
    }

    if (!validateName(name)) {
      return res.status(400).json({ message: 'Name must be between 20 and 60 characters' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    if (!validateAddress(address)) {
      return res.status(400).json({ message: 'Address must not exceed 400 characters' });
    }

    const passCheck = validatePassword(password);
    if (!passCheck.isValid) {
      return res.status(400).json({ message: passCheck.message });
    }

    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      address,
      password: hashedPassword,
      role
    });

    res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role
    });
  } catch (error) {
    console.error('Error adding user:', error);
    res.status(500).json({ message: 'Server error adding user' });
  }
};

// @desc    Add new Store (and its Store Owner)
// @route   POST /api/admin/stores
// @access  Private/Admin
const addStore = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { storeName, storeEmail, storeAddress, ownerPassword } = req.body;

    if (!storeName || !storeEmail || !storeAddress || !ownerPassword) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Valide Store Name length. Let's make it min 3, max 100 for versatility
    if (storeName.length < 3 || storeName.length > 100) {
      return res.status(400).json({ message: 'Store Name must be between 3 and 100 characters' });
    }

    if (!validateEmail(storeEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    if (!validateAddress(storeAddress)) {
      return res.status(400).json({ message: 'Address must not exceed 400 characters' });
    }

    const passCheck = validatePassword(ownerPassword);
    if (!passCheck.isValid) {
      return res.status(400).json({ message: `Owner Password: ${passCheck.message}` });
    }

    // Check if email is already taken in Users table
    const emailExists = await User.findOne({ where: { email: storeEmail } });
    if (emailExists) {
      return res.status(400).json({ message: 'A user or store owner already exists with this email' });
    }

    // Create the Store Owner User
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(ownerPassword, salt);

    // Let's name the owner "[Store Name] Owner" or similar, ensuring it is 20-60 characters if required!
    // Wait! The user name MUST be 20-60 characters. So let's generate a name that satisfies this,
    // e.g., "Store Owner of " + storeName, or if that is shorter than 20 characters, pad it, or let the Admin input it!
    // Wait! Let's allow the admin to optionally provide the owner's actual name, and default it to a valid name if not provided.
    // Let's require the owner's name, or default it to: "Store Owner - " + storeName. If that's less than 20 characters, let's pad it to satisfy min 20 chars!
    let ownerName = req.body.ownerName || `Store Owner - ${storeName}`;
    if (ownerName.length < 20) {
      ownerName = ownerName.padEnd(20, ' ');
    }
    if (ownerName.length > 60) {
      ownerName = ownerName.slice(0, 60);
    }

    const owner = await User.create({
      name: ownerName,
      email: storeEmail,
      address: storeAddress,
      password: hashedPassword,
      role: 'store_owner'
    }, { transaction });

    // Create the Store
    const store = await Store.create({
      name: storeName,
      email: storeEmail,
      address: storeAddress,
      ownerId: owner.id
    }, { transaction });

    await transaction.commit();

    res.status(201).json({
      message: 'Store and Owner created successfully',
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        ownerId: store.ownerId
      },
      owner: {
        id: owner.id,
        name: owner.name,
        email: owner.email,
        role: owner.role
      }
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Error adding store:', error);
    res.status(500).json({ message: 'Server error adding store' });
  }
};

// @desc    Get all stores (with pagination, filtering and sorting)
// @route   GET /api/admin/stores
// @access  Private/Admin
const getStores = async (req, res) => {
  try {
    const { name, email, address, sortBy, sortOrder } = req.query;

    const whereClause = {};
    if (name) whereClause.name = { [Op.like]: `%${name}%` };
    if (email) whereClause.email = { [Op.like]: `%${email}%` };
    if (address) whereClause.address = { [Op.like]: `%${address}%` };

    const sortField = sortBy || 'name';
    const sortDir = sortOrder || 'ASC';

    let orderExpression;
    if (sortField === 'rating') {
      orderExpression = [sequelize.literal('averageRating'), sortDir];
    } else {
      orderExpression = [sortField, sortDir];
    }

    const stores = await Store.findAll({
      where: whereClause,
      attributes: [
        'id', 'name', 'email', 'address', 'createdAt',
        [sequelize.fn('AVG', sequelize.col('ratings.rating')), 'averageRating']
      ],
      include: [
        {
          model: Rating,
          as: 'ratings',
          attributes: []
        }
      ],
      group: ['Store.id'],
      order: [orderExpression]
    });

    res.json(stores);
  } catch (error) {
    console.error('Error fetching stores:', error);
    res.status(500).json({ message: 'Server error fetching stores' });
  }
};

// @desc    Get all Users (Normal and Admin)
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy, sortOrder } = req.query;

    const whereClause = {
      role: { [Op.in]: ['user', 'admin'] } // only normal and admin users here
    };

    if (name) whereClause.name = { [Op.like]: `%${name}%` };
    if (email) whereClause.email = { [Op.like]: `%${email}%` };
    if (address) whereClause.address = { [Op.like]: `%${address}%` };
    if (role && ['user', 'admin'].includes(role)) {
      whereClause.role = role;
    }

    const sortField = sortBy || 'name';
    const sortDir = sortOrder || 'ASC';

    const users = await User.findAll({
      where: whereClause,
      attributes: { exclude: ['password'] },
      order: [[sortField, sortDir]]
    });

    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

// @desc    Get details of all users (normal, admin, and store_owner)
// @route   GET /api/admin/all-users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy, sortOrder } = req.query;

    const whereClause = {};
    if (name) whereClause.name = { [Op.like]: `%${name}%` };
    if (email) whereClause.email = { [Op.like]: `%${email}%` };
    if (address) whereClause.address = { [Op.like]: `%${address}%` };
    if (role) whereClause.role = role;

    const sortField = sortBy || 'name';
    const sortDir = sortOrder || 'ASC';

    // If sorting by rating, we will fetch users, then join store, and average ratings.
    // Let's do it in Sequelize.
    let orderExpression;
    if (sortField === 'rating') {
      orderExpression = [sequelize.literal('storeRating'), sortDir];
    } else {
      orderExpression = [sortField, sortDir];
    }

    const users = await User.findAll({
      where: whereClause,
      attributes: [
        'id', 'name', 'email', 'address', 'role', 'createdAt',
        [
          sequelize.literal(`(
            SELECT AVG(r.rating)
            FROM Ratings AS r
            INNER JOIN Stores AS s ON s.id = r.storeId
            WHERE s.ownerId = User.id
          )`),
          'storeRating'
        ]
      ],
      include: [
        {
          model: Store,
          as: 'store',
          attributes: ['id', 'name']
        }
      ],
      order: [orderExpression]
    });

    res.json(users);
  } catch (error) {
    console.error('Error fetching all users details:', error);
    res.status(500).json({ message: 'Server error fetching all users' });
  }
};

module.exports = {
  getDashboardStats,
  addUser,
  addStore,
  getStores,
  getUsers,
  getAllUsers
};
