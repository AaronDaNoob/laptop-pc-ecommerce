# Club Laptops & Electronics

An enterprise-grade, full-stack e-commerce platform and technical repair hub built with React, TypeScript, Tailwind CSS, Express.js, PostgreSQL, and Drizzle ORM.

## Architectural Overview

Club Laptops is architected as a robust modern web application featuring:
- **Frontend SPA**: Built with Vite, React, Wouter for routing, TanStack React Query for server state management, and Radix UI primitives styled with Tailwind CSS.
- **Backend API Server**: Node.js and Express REST API featuring rigorous Zod request validation, secure parameterized queries via Drizzle ORM, and safe error logging.
- **Database Schema**: Fully normalized PostgreSQL schema managing products, orders, repair bookings, sell-back requests, and user reviews.

## Key Features & Capabilities

- **Curated Hardware Catalog**: Browse high-end gaming laptops, professional workstations, and ultrabooks with multi-facet filtering (brand, category, price range) and spec inspections.
- **Secure Server-Side Checkout & Coupons**: Server-validated order placement supporting instant real-time promo code application (`WELCOME10`, `TECH20`, `VIP50`) with server-side total recalculation.
- **Persistent Wishlist**: Client-side wishlist state management backed by `localStorage` synchronization.
- **Customer Reviews & Ratings**: Star rating summaries and verified purchase review submissions per product.
- **Technical Repair & Trade-In Services**: Booking system for diagnostic consultations and device sell-back requests with image upload controls.
- **Admin Dashboard**: Comprehensive inventory management, order tracking, and service appointment handling.

## Database Schema (`shared/schema.ts`)

- `products`: ID, name, brand, price (cents), category, image, condition, specs (JSON), inStock.
- `orders`: ID, customer details, items (JSON), totalAmount (cents), status, createdAt.
- `product_reviews`: ID, productId, rating (1-5), authorName, comment, verifiedPurchase, createdAt.
- `repair_appointments` & `sell_requests`: Full lifecycle management tables for service bookings and trade-ins.

## Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL database

### Installation & Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/AaronDaNoob/laptop-pc-ecommerce.git
   cd laptop-pc-ecommerce
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables (`.env`):
   ```env
   DATABASE_URL=postgresql://user:password@localhost:5432/laptop_ecommerce
   SESSION_SECRET=your_secure_session_secret
   ```

4. Run database migrations:
   ```bash
   npm run db:push
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Build for production:
   ```bash
   npm run build
   npm start
   ```

## License

MIT
