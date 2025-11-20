# 🎛️ Food Delivery Platform - Admin Dashboard

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js_16-black?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-FF6384?style=for-the-badge&logo=chart.js&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)

**A powerful admin dashboard for complete platform management and analytics**

[Features](#-features) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started) • [Dashboard](#-dashboard-features)

</div>

---

## 🌟 Overview

A comprehensive admin dashboard built with Next.js 16, featuring real-time analytics, restaurant management, order processing, driver management, and financial reporting.

### Key Highlights

- 📊 **Real-time Analytics** - Live dashboard with revenue tracking
- 🏪 **Restaurant Management** - Complete CRUD for restaurants and menus
- 📦 **Order Management** - View, update, and track all orders
- 👨‍💼 **User Management** - Manage customers, drivers, and restaurant owners
- 💰 **Financial Reports** - Income tracking, payouts, and commissions
- 📈 **Data Visualization** - Beautiful charts with Recharts
- 🍳 **Kitchen Display** - Real-time order display for restaurants
- 📥 **Export Functions** - CSV/PDF export for reports

---

## ✨ Features

### Dashboard & Analytics
- ✅ Real-time statistics (orders, revenue, users)
- ✅ Revenue charts (daily, weekly, monthly)
- ✅ Order status distribution
- ✅ Top restaurants and popular items
- ✅ Performance metrics
- ✅ Custom date range filtering

### Restaurant Management
- ✅ Restaurant approval workflow
- ✅ Restaurant profile editing
- ✅ Operating hours configuration
- ✅ Commission rate management
- ✅ Restaurant status control
- ✅ Menu category management
- ✅ Menu item CRUD operations
- ✅ Instant price editing
- ✅ Image upload and management
- ✅ One-click item activation/deactivation

### Order Management
- ✅ View all orders (real-time updates)
- ✅ Order status management
- ✅ Manual order creation
- ✅ Order assignment to drivers
- ✅ Order type filtering (delivery, takeaway, dine-in)
- ✅ Order history and search
- ✅ Kitchen Display System (KDS)
- ✅ Order details and tracking

### Driver Management
- ✅ Driver approval workflow
- ✅ Driver profile management
- ✅ Availability status tracking
- ✅ Delivery history
- ✅ Performance ratings
- ✅ Payout management
- ✅ Commission tracking

### User Management
- ✅ Customer list and profiles
- ✅ User role assignment
- ✅ Account status control
- ✅ Order history per user
- ✅ Address management

### Financial Reports
- ✅ Daily/monthly income reports
- ✅ Restaurant earnings breakdown
- ✅ Driver payout tracking
- ✅ Commission calculations
- ✅ Export to CSV/PDF
- ✅ Payment status tracking

---

## 🛠️ Tech Stack

- **Next.js 16** - React framework with App Router
- **React 19** - Latest React with Server Components
- **TypeScript 5** - Type-safe development
- **Tailwind CSS 4** - Utility-first styling
- **Recharts** - Data visualization library
- **date-fns** - Modern date utility library
- **Playwright** - End-to-end testing
- **ESLint** - Code quality and consistency

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v20.x or higher)
- npm (v9.x or higher)
- Backend API running on port 3001

### Installation

1. **Navigate to the admin-frontend directory**
```bash
cd /mnt/f/Development/fooddelivery/admin-frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env.local
# Edit .env.local with your configuration
```

4. **Start development server**
```bash
npm run dev
```

The admin dashboard will be available at **http://localhost:3002**

---

## 🔑 Environment Variables

Create a `.env.local` file in the root directory:

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1

# App Configuration
NEXT_PUBLIC_APP_NAME="Food Delivery Admin"
NEXT_PUBLIC_ADMIN_EMAIL=admin@fooddelivery.com
```

---

## 📁 Project Structure

```
admin-frontend/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/            # Auth layout group
│   │   │   └── login/         # Admin login
│   │   ├── dashboard/         # Main dashboard
│   │   ├── restaurants/       # Restaurant management
│   │   │   ├── [id]/         # Restaurant details
│   │   │   │   └── menu/     # Menu management
│   │   │   └── pending/      # Pending approvals
│   │   ├── orders/            # Order management
│   │   │   ├── create/       # Manual order creation
│   │   │   └── kitchen/      # Kitchen display
│   │   ├── drivers/           # Driver management
│   │   ├── users/             # User management
│   │   ├── payouts/           # Payout management
│   │   ├── reports/           # Financial reports
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home/redirect
│   ├── components/            # React components
│   │   ├── ui/               # Reusable UI components
│   │   ├── dashboard/        # Dashboard components
│   │   ├── charts/           # Chart components
│   │   ├── restaurant/       # Restaurant components
│   │   ├── menu/             # Menu management components
│   │   ├── order/            # Order components
│   │   └── layout/           # Layout components
│   ├── contexts/             # React contexts
│   │   └── AuthContext.tsx   # Authentication state
│   ├── hooks/                # Custom React hooks
│   │   ├── useAuth.ts        # Authentication hook
│   │   └── useStats.ts       # Statistics hook
│   ├── lib/                  # Utility functions
│   │   ├── api.ts           # API client
│   │   └── utils.ts         # Helper functions
│   └── types/                # TypeScript types
│       ├── api.ts           # API response types
│       └── models.ts        # Data models
├── public/                   # Static assets
│   ├── images/              # Images
│   └── icons/               # Icons
├── tests/                    # E2E tests
│   └── e2e/                 # Playwright tests
├── .env.local               # Environment variables
├── next.config.ts           # Next.js configuration
├── tailwind.config.ts       # Tailwind CSS config
├── tsconfig.json            # TypeScript config
└── package.json             # Dependencies
```

---

## 📜 Scripts

```bash
# Development
npm run dev                # Start development server (port 3002)
npm run build              # Build for production
npm run start              # Start production server

# Code Quality
npm run lint               # Run ESLint

# Testing
npm run test:e2e           # Run E2E tests
npm run test:e2e:ui        # Run E2E tests with UI
npm run test:e2e:headed    # Run E2E tests in headed mode
```

---

## 📊 Dashboard Features

### Main Dashboard
- **Overview Cards**: Total orders, revenue, active restaurants, active drivers
- **Revenue Chart**: Daily/weekly/monthly revenue trends
- **Order Status**: Real-time order distribution pie chart
- **Recent Orders**: Latest orders with quick actions
- **Top Performers**: Top restaurants by orders and revenue
- **Quick Actions**: Direct links to common tasks

### Restaurant Management Dashboard
- **Pending Approvals**: List of restaurants awaiting approval
- **Active Restaurants**: All approved restaurants with filters
- **Restaurant Details**: Complete profile with menu management
- **Menu Editor**: Visual menu item editor with image upload
- **Category Management**: Create and organize menu categories
- **Item Management**: Add, edit, delete menu items with pricing

### Order Management Dashboard
- **All Orders**: Comprehensive order list with filters
- **Order Details**: Full order information with timeline
- **Status Updates**: Quick status change with notifications
- **Manual Orders**: Create orders for phone/walk-in customers
- **Kitchen Display**: Real-time order display for kitchen staff
- **Order Search**: Search by order number, customer, restaurant

### Driver Management Dashboard
- **Driver List**: All drivers with status and ratings
- **Pending Approvals**: New driver applications
- **Driver Details**: Profile, documents, delivery history
- **Performance Metrics**: Ratings, completed orders, earnings
- **Availability**: Real-time driver availability status

### Financial Reports
- **Income Overview**: Total revenue, commissions, payouts
- **Date Range Filter**: Custom period selection
- **Restaurant Earnings**: Breakdown by restaurant
- **Driver Payouts**: Pending and completed payouts
- **Commission Reports**: Platform commission tracking
- **Export Options**: Download as CSV or PDF

---

## 🧪 Testing

### End-to-End Testing with Playwright

```bash
# Run all E2E tests
npm run test:e2e

# Run tests with UI mode (interactive)
npm run test:e2e:ui

# Run tests in headed mode (see browser)
npm run test:e2e:headed
```

---

## 🚢 Deployment

### Deploy to Vercel (Recommended)

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Login to Vercel**
```bash
vercel login
```

3. **Deploy**
```bash
vercel --prod
```

4. **Configure Environment Variables**
   - Go to Vercel Dashboard → Your Project → Settings → Environment Variables
   - Add all variables from `.env.local`

### Build for Production

```bash
npm run build
npm run start
```

---

## 🎯 Performance Optimizations

### Implemented Optimizations
- ✅ React Server Components for reduced JavaScript
- ✅ Next.js Image Optimization
- ✅ Dynamic imports for code splitting
- ✅ Tailwind CSS purging for smaller CSS
- ✅ Chart lazy loading with Recharts
- ✅ API route caching
- ✅ Optimized for low-end devices (POS workflow)

### Performance Metrics (Target)
- Lighthouse Score: 85+
- First Contentful Paint: < 2s
- Time to Interactive: < 4s
- Smooth operation on low-end hardware

---

## 🔐 Security Features

- Role-based access control (Admin only)
- HttpOnly cookies for JWT tokens
- CSRF protection on forms
- Input validation and sanitization
- Content Security Policy headers
- XSS protection
- Audit logs for critical actions
- Secure file upload handling

---

## 🎨 UI Components

### Custom Components
- **StatCard**: Dashboard statistics cards
- **RevenueChart**: Line/bar charts for revenue
- **OrderTable**: Sortable, filterable order table
- **MenuItemCard**: Menu item with quick edit
- **ImageUpload**: Drag-and-drop image upload
- **StatusBadge**: Colored status indicators
- **DateRangePicker**: Custom date selection
- **KitchenDisplay**: Real-time order cards

---

## 👥 User Roles & Permissions

### Admin Role
- Full access to all features
- User management
- System configuration
- Financial reports
- Restaurant approval
- Driver approval

### Restaurant Owner Role (Future)
- Own restaurant management
- Own menu management
- Order management for own restaurant
- Own earnings reports

---

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Tablet browsers (for POS workflow)

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'feat: add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

MIT License - see [LICENSE](../LICENSE) file

---
