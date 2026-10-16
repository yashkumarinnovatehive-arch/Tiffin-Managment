# TiffinBox — Tiffin Service Management System

A production-ready **MERN Stack** application for managing office meals, tiffin subscriptions, vendor operations, daily headcounts, and order tracking.

## Tech Stack

| Layer     | Technology                              |
| --------- | --------------------------------------- |
| Frontend  | React 18, Vite, Tailwind CSS, Axios     |
| Backend   | Node.js, Express.js, MongoDB, Mongoose  |
| Auth      | JWT, bcryptjs                           |
| Icons     | Lucide React                            |

## Features

- **3 User Roles**: Employee, Vendor, Admin
- **Authentication**: JWT-based with bcrypt password hashing
- **Role-based Access**: Protected routes and API authorization
- **Employee**: Browse vendors, view menus, subscribe, track orders
- **Vendor**: Manage menus, view orders, headcount, reports
- **Admin**: User management, vendor approval, office CRUD, analytics
- **Headcount System**: Daily meal requirement tracking
- **Responsive UI**: Mobile, tablet, laptop, desktop

## Project Setup

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- npm

### Backend

```bash
cd backend
npm install
# Create .env from .env.example
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Environment Variables

```
MONGO_URI=mongodb://127.0.0.1:27017/tiffin_management
JWT_SECRET=your_secret_here
PORT=5000
CLIENT_URL=http://localhost:5173
```

## API Endpoints

| Module         | Base Route           |
| -------------- | -------------------- |
| Auth           | `/api/auth`          |
| Users          | `/api/users`         |
| Vendors        | `/api/vendors`       |
| Menus          | `/api/menus`         |
| Subscriptions  | `/api/subscriptions` |
| Orders         | `/api/orders`        |
| Headcounts     | `/api/headcounts`    |
| Admin          | `/api/admin`         |
| Notifications  | `/api/notifications` |

## Architecture

```
backend/           # Express API (MVC)
├── config/        # Database config
├── controllers/   # Business logic
├── middleware/     # Auth, role, error
├── models/        # Mongoose schemas
├── routes/        # Express routes
└── utils/         # Helpers

frontend/          # React SPA
├── src/
│   ├── components/  # Reusable UI
│   ├── context/     # Auth context
│   ├── pages/       # All views
│   ├── services/    # API layer
│   └── App.jsx      # Router
```

## License

MIT
