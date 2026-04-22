# AgroDirect AI — Backend API

> 🌿 AI-Powered Farmer to Consumer Marketplace Backend

Professional, modular Node.js + Express + MongoDB backend for the AgroDirect AI marketplace platform. Built for easy GitHub deployment, scaling, and frontend integration.

---

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Environment Setup](#environment-setup)
- [API Reference](#api-reference)
- [Frontend Integration](#frontend-integration)
- [Deployment](#deployment)
- [Test Accounts](#test-accounts)

---

## 🛠 Tech Stack

| Technology | Purpose |
|---|---|
| **Node.js 18+** | Runtime |
| **Express.js 4** | Web framework |
| **MongoDB + Mongoose** | Database + ODM |
| **JWT + bcryptjs** | Authentication |
| **Razorpay** | Payment gateway (UPI ready) |
| **Google Gemini AI** | Recommendations, forecasting |
| **Swagger** | API documentation |
| **Nodemailer** | Email notifications |

---

## 📁 Project Structure

```
agrodirect-backend/
├── src/
│   ├── config/
│   │   ├── db.js              # MongoDB connection with retry
│   │   ├── env.js             # Environment validation
│   │   └── seed.js            # Database seeder
│   ├── models/
│   │   ├── User.js            # User (consumer/farmer/admin/delivery)
│   │   ├── Farmer.js          # Farmer profile & farm details
│   │   ├── Product.js         # Marketplace products
│   │   ├── Order.js           # Order lifecycle
│   │   ├── Cart.js            # Shopping cart
│   │   ├── Review.js          # Ratings & reviews
│   │   ├── Waitlist.js        # Beta waitlist
│   │   └── Contact.js         # Contact form
│   ├── controllers/           # Business logic (11 controllers)
│   ├── routes/                # API route definitions (11 routes)
│   ├── middleware/
│   │   ├── authMiddleware.js   # JWT verification
│   │   ├── roleMiddleware.js   # Role-based access
│   │   ├── errorMiddleware.js  # Global error handler
│   │   ├── rateLimiter.js      # Rate limiting
│   │   └── validate.js         # Input validation
│   ├── services/
│   │   ├── paymentService.js   # Razorpay integration
│   │   ├── aiService.js        # Gemini AI integration
│   │   └── notificationService.js # Email/SMS
│   ├── utils/
│   │   ├── helpers.js          # Pagination, responses
│   │   ├── validators.js       # Validation schemas
│   │   └── qrGenerator.js      # Product QR codes
│   ├── docs/
│   │   └── swagger.js          # API documentation
│   ├── app.js                  # Express app setup
│   └── server.js               # Entry point
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ installed
- **MongoDB Atlas** account (free tier works)
- **npm** or **yarn**

### Installation

```bash
# 1. Navigate to backend directory
cd agrodirect-backend

# 2. Install dependencies
npm install

# 3. Copy environment template
cp .env.example .env

# 4. Edit .env with your values (MONGODB_URI and JWT_SECRET are required)

# 5. Seed the database (optional — adds sample data matching frontend)
npm run seed

# 6. Start development server
npm run dev
```

The server will start at `http://localhost:5000`.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start with nodemon (hot reload) |
| `npm start` | Start production server |
| `npm run seed` | Seed database with sample data |
| `npm test` | Run tests |

---

## ⚙️ Environment Setup

Copy `.env.example` to `.env` and configure:

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | ✅ | MongoDB Atlas connection string |
| `JWT_SECRET` | ✅ | Secret key for JWT signing |
| `PORT` | ❌ | Server port (default: 5000) |
| `CORS_ORIGIN` | ❌ | Frontend URL (default: http://localhost:3000) |
| `RAZORPAY_KEY_ID` | ❌ | Razorpay API key |
| `RAZORPAY_KEY_SECRET` | ❌ | Razorpay secret |
| `GEMINI_API_KEY` | ❌ | Google Gemini AI key |
| `SMTP_HOST` | ❌ | Email server host |

---

## 📡 API Reference

**Base URL:** `http://localhost:5000/api`

**Interactive Docs:** `http://localhost:5000/api/docs` (development mode)

### Endpoints Overview

| Route | Description | Auth |
|---|---|---|
| `POST /api/auth/register` | Register user | Public |
| `POST /api/auth/login` | Login | Public |
| `GET /api/auth/me` | Get profile | 🔒 |
| `GET /api/products` | List products (filter, search, sort, paginate) | Public |
| `GET /api/products/:id` | Product detail | Public |
| `POST /api/products` | Create product | 🔒 Farmer |
| `GET /api/farmers` | List verified farmers | Public |
| `GET /api/farmers/:id` | Farmer profile + products | Public |
| `GET /api/cart` | Get cart | 🔒 |
| `POST /api/cart/add` | Add to cart | 🔒 |
| `POST /api/orders` | Place order | 🔒 |
| `GET /api/orders` | Order history | 🔒 |
| `POST /api/payments/create-order` | Create payment | 🔒 |
| `POST /api/payments/verify` | Verify payment | 🔒 |
| `POST /api/reviews` | Submit review | 🔒 |
| `GET /api/admin/dashboard` | Admin stats | 🔒 Admin |
| `GET /api/ai/trending` | Trending products | Public |
| `GET /api/ai/demand-forecast` | Demand forecast | 🔒 Farmer |
| `POST /api/waitlist/join` | Join waitlist | Public |
| `POST /api/waitlist/contact` | Contact form | Public |

### Response Format

All endpoints return standardized JSON:

```json
{
  "success": true,
  "message": "Products fetched",
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Query Parameters

```
GET /api/products?category=Fruits&search=avocado&sort=-price&page=1&limit=20&organic=true
```

| Param | Description |
|---|---|
| `category` | Filter: Vegetables, Fruits, Dairy, Organic, Grains |
| `search` | Full-text search on name, description, tags |
| `sort` | Sort fields (prefix `-` for descending): `-price`, `rating` |
| `page` | Page number (default: 1) |
| `limit` | Items per page (default: 20, max: 50) |
| `organic` | Filter organic products: `true` |
| `minPrice` | Minimum price filter |
| `maxPrice` | Maximum price filter |

---

## 🔗 Frontend Integration

Your React frontend needs minimal changes to connect:

### 1. Add API base URL

```typescript
// src/config/api.ts
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
```

### 2. Replace hardcoded data

```typescript
// Replace PRODUCTS array with API call:
const res = await fetch(`${API_BASE}/products?category=${activeCategory}`);
const { data } = await res.json();

// Replace FARMERS array:
const res = await fetch(`${API_BASE}/farmers`);
const { data } = await res.json();
```

### 3. Wire up waitlist form

```typescript
// On form submit:
const res = await fetch(`${API_BASE}/waitlist/join`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ fullName, email, role }),
});
```

### 4. Add Vite proxy (optional for dev)

```typescript
// vite.config.ts — add proxy to avoid CORS in development
server: {
  proxy: {
    '/api': 'http://localhost:5000',
  },
},
```

---

## 🚢 Deployment

### Render

1. Push to GitHub
2. Create New Web Service on [render.com](https://render.com)
3. Connect your GitHub repo, set root directory to `agrodirect-backend`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables in Render dashboard

### Railway

1. Push to GitHub
2. Create new project on [railway.app](https://railway.app)
3. Deploy from GitHub, set root directory to `agrodirect-backend`
4. Add environment variables
5. Railway auto-detects Node.js and deploys

### MongoDB Atlas (Database)

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create free M0 cluster
3. Create database user
4. Whitelist IP (use `0.0.0.0/0` for cloud deployment)
5. Copy connection string to `MONGODB_URI`

---

## 🔐 Test Accounts

After running `npm run seed`:

| Role | Email | Password |
|---|---|---|
| Farmer | marvin@agrodirect.ai | farmer123456 |
| Farmer | savannah@agrodirect.ai | farmer123456 |
| Admin | admin@agrodirect.ai | admin1234567 |
| Consumer | consumer@agrodirect.ai | consumer12345 |

---

## 🔒 Security

- JWT authentication with 24h expiry
- bcryptjs password hashing (12 salt rounds)
- Input validation on all endpoints (express-validator)
- Rate limiting (tiered: auth 10/15min, general 100/15min, AI 30/15min)
- Helmet HTTP security headers
- CORS restricted to frontend origin
- Role-based access control (consumer/farmer/admin/delivery)
- MongoDB injection prevention via Mongoose schemas

---

## 📄 License

MIT License — © 2026 AgroDirect AI
