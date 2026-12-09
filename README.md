# U Mingle 💍
### Your Perfect Wedding Starts Here

U Mingle is a modern wedding services marketplace that connects customers with professional wedding vendors. Customers can discover wedding services, explore vendors, and send booking requests. Vendors can manage services, handle bookings, and upgrade to premium subscriptions.

## ✨ Key Features

### 👤 Customer
- Browse wedding services.
- Explore different service categories.
- View service details and vendor information.
- Send booking requests.
- Track booking status.
- Cancel pending booking requests.
- Manage personal profile.

### 🏪 Vendor
- Vendor registration and authentication.
- Create and manage wedding services.
- Upload service images.
- Manage incoming booking requests.
- Accept or reject booking requests.
- View customer contact information for relevant bookings.
- Manage vendor profile.
- Upgrade to Premium subscription.

### 💎 Subscription System
- Free vendor accounts.
- Maximum 3 services for free vendors.
- Premium subscription through Stripe.
- Premium vendors can add more services.

### 🛡️ Admin
- Admin dashboard.
- Role-based access control.
- Manage platform activities.
- Monitor users and services.

## 🛠️ Technology Stack

### Frontend
- Next.js
- React.js
- JavaScript
- Tailwind CSS
- DaisyUI
- Lucide React

### Backend
- Next.js API Routes
- Node.js
- MongoDB
- Better Auth

### Payment & Integrations
- Stripe
- ImgBB API

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Navigate to Project

```bash
cd U-Mingle
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory.

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000

MONGO_DB_URL=your_mongodb_connection_string
MONGODB_DB=your_database_name

BETTER_AUTH_SECRET=your_secret_key
BETTER_AUTH_URL=http://localhost:3000

STRIPE_SECRET_KEY=your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

IMGBB_API_KEY=your_imgbb_api_key
```

**Note:** Verify the exact environment variable names in your project before using this template.

### 5. Run Development Server

```bash
npm run dev
```

Open:

http://localhost:3000

## 📁 Project Structure

```text
U-Mingle/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   ├── components/
│   │   ├── customer-dashboard/
│   │   ├── vendor-dashboard/
│   │   ├── admin-dashboard/
│   │   ├── services/
│   │   ├── login/
│   │   ├── register/
│   │   └── profile/
│   │
│   └── lib/
│       ├── auth.js
│       ├── mongodb.js
│       └── stripe.js
│
├── .env.local
├── package.json
└── README.md
```

## 🔄 Booking Workflow

1. Customer explores wedding services.
2. Customer selects a service.
3. Customer submits a booking request.
4. Vendor receives the booking request.
5. Vendor accepts or rejects the request.
6. Customer tracks the booking status.
7. Customer can cancel a pending request.

## 💳 Vendor Subscription Workflow

1. Vendor registers for an account.
2. Free vendors can add up to 3 services.
3. Vendor can upgrade to Premium.
4. Stripe handles subscription payments.
5. Eligible Premium vendors can add more services.

## 🔐 Security

- Better Auth authentication.
- Role-based authorization.
- Protected dashboard routes.
- Server-side booking ownership verification.
- Backend service limit enforcement.
- Secure payment processing.
- Environment variables for sensitive credentials.

## ⚙️ Available Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

Check `package.json` for available scripts.

## 🌐 Future Improvements

- Advanced service filtering.
- Vendor reviews and ratings.
- Customer-vendor messaging.
- Wedding planning tools.
- Booking notifications.
- Enhanced analytics dashboard.

## 👨‍💻 Developer

**Montasir Islam**

Web Developer | Next.js | React.js | MongoDB

## 📄 License

This project is currently developed for educational and portfolio purposes. Add a license before distributing it publicly.
