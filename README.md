# 💍 U Mingle
### Your Perfect Wedding Starts Here

U Mingle is a modern wedding services marketplace that connects customers with professional wedding vendors. Customers can explore wedding services, find suitable vendors, and send booking requests. Vendors can manage their services, handle bookings, and grow their businesses through premium subscriptions.

## ✨ Important Features

- **User Authentication:** Secure registration and login system.
- **Role-Based Dashboard:** Separate dashboards for Customers, Vendors, and Admins.
- **Explore Services:** Browse wedding services across different categories.
- **Service Management:** Vendors can create, update, and manage their service listings.
- **Booking System:** Customers can send booking requests with event details.
- **Booking Management:** Vendors can accept or reject booking requests.
- **Booking Cancellation:** Customers can cancel pending booking requests.
- **Vendor Profiles:** View vendor information and contact details.
- **Premium Subscription:** Vendors can upgrade their accounts through Stripe.
- **Service Limit:** Free vendors can add up to 3 services, while Premium vendors can add more.
- **Responsive Design:** Optimized for desktop, tablet, and mobile devices.

## 🛠️ Technology Stack

### Frontend
- Next.js
- React.js
- JavaScript
- Tailwind CSS
- DaisyUI
- Lucide React

### Backend & Database
- Next.js API Routes
- Node.js
- MongoDB
- Better Auth

### Integrations
- Stripe
- ImgBB API

## 🚀 Installation Instructions

### Prerequisites
- Node.js
- npm
- MongoDB

### 1. Clone the Repository

```bash
git clone https://github.com/Montasir180/u-mingle.git
```

### 2. Navigate to the Project

```bash
cd u-mingle
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory and configure the required environment variables.

```env
MONGO_DB_URL=your_mongodb_connection_string
MONGODB_DB=your_database_name

BETTER_AUTH_SECRET=your_auth_secret
BETTER_AUTH_URL=http://localhost:3000

NEXT_PUBLIC_APP_URL=http://localhost:3000

STRIPE_SECRET_KEY=your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

IMGBB_API_KEY=your_imgbb_api_key
```

Replace the example values with your actual credentials. Check the source code for the exact environment variable names required by your configuration.

## 💻 How to Run the Project Locally

Start the development server:

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

### Production Build

To create a production build:

```bash
npm run build
```

To start the production server:

```bash
npm run start
```

## 🌐 Live Website

**Live Project:**  
https://u-mingle.vercel.app/

## 📂 Client Repository Links

**GitHub Repository:**  
https://github.com/Montasir180/u-mingle

## 👨‍💻 Developer

**Montasir Islam**

Web Developer | Next.js | React.js | MongoDB

---

⭐ If you like this project, consider giving the repository a star!
