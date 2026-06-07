const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const sequelize = require('./config/db');
const { User, Store, Rating } = require('./models');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const storeRoutes = require('./routes/storeRoutes');
const ownerRoutes = require('./routes/ownerRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/owner', ownerRoutes);

// Simple Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Store Rating Platform Backend is running.' });
});

// Sync database and seed initial data
const PORT = process.env.PORT || 5000;

const seedDatabase = async () => {
  try {
    // Check if admin user already exists
    const adminCount = await User.count({ where: { role: 'admin' } });
    if (adminCount === 0) {
      console.log('Seeding initial database tables...');

      const salt = await bcrypt.genSalt(10);
      const adminHashedPassword = await bcrypt.hash('AdminPass123!', salt);
      const userHashedPassword = await bcrypt.hash('UserPass123!', salt);
      const ownerHashedPassword = await bcrypt.hash('OwnerPass123!', salt);
      const owner2HashedPassword = await bcrypt.hash('OwnerPass123!', salt);

      // 1. Create Admin
      const admin = await User.create({
        name: 'System Administrator Account',
        email: 'admin@ratingplatform.com',
        password: adminHashedPassword,
        address: 'System Admin Head Office, Suite 404, Tech Park',
        role: 'admin'
      });

      // 2. Create Normal User
      const user = await User.create({
        name: 'Jonathan Edward Miller Senior',
        email: 'user@ratingplatform.com',
        password: userHashedPassword,
        address: '123 Maple Street, Apt 4B, Springfield, IL',
        role: 'user'
      });

      // 3. Create Store Owner 1
      const owner1 = await User.create({
        name: 'Owner of Pizza Palace Store',
        email: 'pizza@ratingplatform.com',
        password: ownerHashedPassword,
        address: '456 Italian Way, Pizza District, NY',
        role: 'store_owner'
      });

      // 4. Create Store Owner 2
      const owner2 = await User.create({
        name: 'Owner of Organic Groceries Shop',
        email: 'groceries@ratingplatform.com',
        password: owner2HashedPassword,
        address: '789 Green Avenue, Eco Village, CA',
        role: 'store_owner'
      });

      // 5. Create Stores
      const store1 = await Store.create({
        name: 'Pizza Palace',
        email: 'pizza@ratingplatform.com',
        address: '456 Italian Way, Pizza District, NY',
        ownerId: owner1.id
      });

      const store2 = await Store.create({
        name: 'Organic Groceries Shop',
        email: 'groceries@ratingplatform.com',
        address: '789 Green Avenue, Eco Village, CA',
        ownerId: owner2.id
      });

      // 6. Create Initial Ratings
      await Rating.create({
        userId: user.id,
        storeId: store1.id,
        rating: 5
      });

      await Rating.create({
        userId: user.id,
        storeId: store2.id,
        rating: 4
      });

      console.log('Database seeded successfully.');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

sequelize
  .sync({ force: false }) // Keep false to avoid losing data on restarts
  .then(async () => {
    console.log('MySQL Database synced successfully.');
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Unable to connect to the database:', err);
  });
