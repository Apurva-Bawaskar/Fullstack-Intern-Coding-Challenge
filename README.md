# Store Rating Platform

The **Store Rating Platform** is a full-stack web application built using **React.js**, **Express.js**, and **MySQL**. It features a modern, responsive user interface with glassmorphic cards, custom typography, animations, and star rating interactions.

## 🚀 Getting Started

Both the backend and frontend servers are currently running on your system!
- **Frontend URL**: [http://localhost:5173/](http://localhost:5173/)
- **Backend API URL**: [http://localhost:5000/api/](http://localhost:5000/api/)

### 🔑 Test Credentials

The database has been pre-seeded with these test credentials for each user role:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **System Administrator** | `admin@ratingplatform.com` | `AdminPass123!` | Complete control over users, stores, and stats |
| **Normal User** | `user@ratingplatform.com` | `UserPass123!` | Search stores, rate stores, and change passwords |
| **Store Owner** | `pizza@ratingplatform.com` | `OwnerPass123!` | View ratings and review list for Pizza Palace |

---

## 🛠️ Tech Stack

- **Frontend**: React.js (Vite), Axios, Lucide React, and custom Vanilla CSS.
- **Backend**: Node.js, Express.js, and Sequelize ORM.
- **Database**: MySQL.

---

## 📋 Features & Design Rules Enforced

1. **Role-Based Interfaces**:
   - **Admin Dashboard**: Displays stats (users, stores, ratings counts), list management tabs, and modals to create users and stores. Includes a combined user directory tab that shows the store owner's average rating.
   - **User Dashboard**: Card explorer grid showing overall rating, user's submitted rating, search bar, and interactive star selectors to submit/modify feedback.
   - **Store Owner Dashboard**: Store review analytics showing the average rating alongside a reviews list.
2. **Sorting & Filtering**: All listings support dynamic filtering and table header sorting (ascending/descending) on key fields.
3. **Form Validations**: Enforced on both frontend and backend:
   - **Name**: 20-60 characters (enforced on user creation/signup, with helpful counter).
   - **Address**: Max 400 characters.
   - **Password**: 8-16 characters, must include at least one uppercase letter and one special character.
   - **Email**: Standard format validation.

---

## 📂 Project Structure

```
intern-coding-challenge/
├── backend/
│   ├── config/          # Sequelize database connection config
│   ├── controllers/     # Controller logic (Auth, Admin, Owner, Store)
│   ├── middleware/      # Authentication middleware (JWT & role guards)
│   ├── models/          # Sequelize schema models (User, Store, Rating)
│   ├── routes/          # API endpoint routes
│   └── server.js        # Entry point and database seeder
└── frontend/
    ├── src/
    │   ├── components/  # Reusable UI widgets (Navbar, Modal, StarRating)
    │   ├── pages/       # Dashboard and login/signup screens
    │   ├── index.css    # Sleek CSS styling theme
    │   └── App.jsx      # Authentication and view coordinator
```
