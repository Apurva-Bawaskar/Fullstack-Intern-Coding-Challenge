const { Store, Rating, User } = require('../models');
const sequelize = require('../config/db');
const { Op } = require('sequelize');

// @desc    Get all stores for Normal User (with overall rating and user's specific rating)
// @route   GET /api/stores
// @access  Private/User
const getStoresForUser = async (req, res) => {
  try {
    const { name, address, sortBy, sortOrder } = req.query;
    const userId = req.user.id;

    const whereClause = {};
    if (name) whereClause.name = { [Op.like]: `%${name}%` };
    if (address) whereClause.address = { [Op.like]: `%${address}%` };

    const sortField = sortBy || 'name';
    const sortDir = sortOrder || 'ASC';

    let orderExpression;
    if (sortField === 'rating') {
      orderExpression = [sequelize.literal('averageRating'), sortDir];
    } else if (sortField === 'userRating') {
      orderExpression = [sequelize.literal('userRating'), sortDir];
    } else {
      orderExpression = [sortField, sortDir];
    }

    const stores = await Store.findAll({
      where: whereClause,
      attributes: [
        'id', 'name', 'email', 'address',
        [sequelize.fn('AVG', sequelize.col('ratings.rating')), 'averageRating'],
        [
          sequelize.literal(`(
            SELECT rating FROM Ratings
            WHERE Ratings.storeId = Store.id AND Ratings.userId = ${userId}
            LIMIT 1
          )`),
          'userRating'
        ]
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
    console.error('Error fetching stores for user:', error);
    res.status(500).json({ message: 'Server error fetching stores' });
  }
};

// @desc    Submit or Modify rating for a store
// @route   POST /api/stores/:id/rate
// @access  Private/User
const submitOrUpdateRating = async (req, res) => {
  try {
    const storeId = req.params.id;
    const { rating } = req.body;
    const userId = req.user.id;

    // Validate rating
    const ratingVal = parseInt(rating);
    if (isNaN(ratingVal) || ratingVal < 1 || ratingVal > 5) {
      return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
    }

    // Verify store exists
    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Upsert rating (find existing or create new)
    const [storeRating, created] = await Rating.findOrCreate({
      where: { userId, storeId },
      defaults: { rating: ratingVal }
    });

    if (!created) {
      storeRating.rating = ratingVal;
      await storeRating.save();
    }

    // Recalculate average rating for store response
    const avgResult = await Rating.findOne({
      where: { storeId },
      attributes: [[sequelize.fn('AVG', sequelize.col('rating')), 'averageRating']],
      raw: true
    });

    res.json({
      message: created ? 'Rating submitted successfully' : 'Rating modified successfully',
      rating: storeRating,
      averageRating: parseFloat(avgResult.averageRating || 0)
    });
  } catch (error) {
    console.error('Error submitting/modifying rating:', error);
    res.status(500).json({ message: 'Server error submitting rating' });
  }
};

module.exports = {
  getStoresForUser,
  submitOrUpdateRating
};
