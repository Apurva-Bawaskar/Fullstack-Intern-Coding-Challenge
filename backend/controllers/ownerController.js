const { Store, Rating, User } = require('../models');
const sequelize = require('../config/db');

// @desc    Get Store Owner Dashboard details (average rating and list of users who submitted ratings)
// @route   GET /api/owner/dashboard
// @access  Private/Owner
const getOwnerDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;
    const { sortBy, sortOrder } = req.query;

    // Find the store owned by this user
    const store = await Store.findOne({ where: { ownerId } });
    if (!store) {
      return res.status(404).json({ message: 'No store associated with this owner account' });
    }

    // Get average rating of their store
    const avgResult = await Rating.findOne({
      where: { storeId: store.id },
      attributes: [
        [sequelize.fn('AVG', sequelize.col('rating')), 'averageRating'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'totalRatings']
      ],
      raw: true
    });

    const averageRating = parseFloat(avgResult.averageRating || 0).toFixed(1);
    const totalRatings = parseInt(avgResult.totalRatings || 0);

    // Get list of users who submitted ratings with sorting
    const sortField = sortBy || 'createdAt';
    const sortDir = sortOrder || 'DESC';

    let orderExpression;
    if (sortField === 'name') {
      orderExpression = [{ model: User, as: 'user' }, 'name', sortDir];
    } else if (sortField === 'email') {
      orderExpression = [{ model: User, as: 'user' }, 'email', sortDir];
    } else {
      orderExpression = [sortField, sortDir]; // rating or createdAt
    }

    const ratingsList = await Rating.findAll({
      where: { storeId: store.id },
      attributes: ['id', 'rating', 'createdAt'],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['name', 'email']
        }
      ],
      order: [orderExpression]
    });

    // Format ratings for standard UI output
    const formattedRatings = ratingsList.map(item => ({
      id: item.id,
      userName: item.user ? item.user.name : 'Unknown User',
      userEmail: item.user ? item.user.email : 'Unknown Email',
      rating: item.rating,
      date: item.createdAt
    }));

    res.json({
      store: {
        id: store.id,
        name: store.name,
        address: store.address,
        averageRating,
        totalRatings
      },
      ratings: formattedRatings
    });
  } catch (error) {
    console.error('Error fetching owner dashboard:', error);
    res.status(500).json({ message: 'Server error fetching owner dashboard' });
  }
};

module.exports = {
  getOwnerDashboard
};
