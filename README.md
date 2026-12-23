# ShopSphere — Client

ShopSphere is a full-stack small business store application built with Next.js. Customers can browse products, manage their cart, complete online checkout, and track orders. Sellers manage their own products and orders, while administrators manage users and monitor store activity.


## Live Application

- Frontend: https://programming-hero-assessment-client.vercel.app/
- Backend API: https://shopsphere-api-b0hi.onrender.com/


## User Roles

- **Customer:** Browse and search products, filter and sort listings, add products to cart, pay online, view order history, and delete eligible cancelled orders.
- **Seller:** Create, view, update, and delete own products; view and update eligible orders.
- **Admin:** View dashboard statistics, manage users and roles, block users, and monitor all products, orders, and payments.

## Main Features

- Email/password registration and login.
- Google authentication.
- Role-based dashboards and navigation.
- Product details, search, filtering, sorting, and pagination.
- Shopping cart and checkout.
- SSLCommerz sandbox payment integration.
- Customer order history and payment status.
- Seller product and order management.
- Admin user and store management.
- Responsive interface with loading and error feedback.

## Technology Stack

- Next.js 16
- React
- TypeScript
- Tailwind CSS
- React OAuth Google
- Express REST API
- PostgreSQL

## Local Setup

### Requirements
- Node.js
- npm
- Running ShopSphere backend

### Installation

```bash
npm install
```

Create `.env.local` in the client root:

```env
NEXT_PUBLIC_API_URL="http://localhost:5000"
NEXT_PUBLIC_GOOGLE_CLIENT_ID="your_google_oauth_client_id"
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

### Production Build

```bash
npm run build
```

## Authentication and Token Storage

The client receives a JWT from the backend after successful authentication and uses it when calling protected API endpoints.

The token is stored in browser localStorage for this project. This keeps authentication available across page reloads, but localStorage is accessible to JavaScript, so it is more exposed to token theft if an XSS vulnerability exists. A production system could use secure, HttpOnly cookies to reduce that exposure.

## Backend Repository

[ShopSphere Server](https://github.com/naziafarzana/programming-hero-assessment-server)


## Test Accounts

The following production test accounts are available for evaluation:

- Customer: demo.customer@test.com
- Seller: seller@test.com
- Admin: test1@gmail.com

Test passwords will be provided separately in the assessment submission.


## Project Decision

ShopSphere was selected to demonstrate a practical small-business e-commerce workflow, including three distinct user roles, ownership-based access control, database-backed CRUD operations, and a verified online payment flow.
