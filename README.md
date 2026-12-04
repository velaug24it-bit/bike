# NEW INDIA MOTORS — Electric Scooter Showroom Website

Full-stack electric scooter showroom catalogue and admin management platform for **NEW INDIA MOTORS**, South Raja Street, Chennimalai – 638051, Erode District, Tamil Nadu, India.

- **Subtitle:** Sales | Service | Spares
- **Tagline:** *"Ride Smart... Live Better..."*

---

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, Framer Motion, Lucide React, React Router DOM, Axios
- **Backend:** Node.js, Express.js, Mongoose, JWT Authentication, Bcryptjs, Multer, Express Validator, Helmet
- **Database:** MongoDB Atlas

---

## Folder Structure

```text
new-india-motors/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                  # MongoDB Atlas connection (+ optional local test mode)
│   │   ├── controllers/
│   │   │   ├── adminController.js     # Admin login & session verification
│   │   │   ├── brandController.js     # Brand & configurable slot CRUD
│   │   │   ├── enquiryController.js   # Customer enquiries CRUD
│   │   │   ├── productController.js   # Scooter models, variants & filtering
│   │   │   └── showroomController.js  # Showroom contact, Maps & charges settings
│   │   ├── middleware/
│   │   │   ├── auth.js                # JWT Bearer verification
│   │   │   ├── errorHandler.js        # Centralized Express error handling
│   │   │   ├── upload.js              # Multer image upload handling
│   │   │   └── validate.js            # Express-validator error formatter
│   │   ├── models/
│   │   │   ├── Admin.js
│   │   │   ├── Brand.js
│   │   │   ├── Enquiry.js
│   │   │   ├── Product.js
│   │   │   └── ShowroomSettings.js
│   │   ├── routes/
│   │   │   ├── adminRoutes.js
│   │   │   ├── brandRoutes.js
│   │   │   ├── enquiryRoutes.js
│   │   │   ├── productRoutes.js
│   │   │   ├── showroomRoutes.js
│   │   │   └── uploadRoutes.js
│   │   ├── seed/
│   │   │   ├── runSeed.js             # CLI seed script
│   │   │   └── seedData.js            # Verified Franklin Power+, Warivo, BGAUSS & slots
│   │   ├── app.js                     # Express app configuration
│   │   └── server.js                  # Server entrypoint
│   ├── tests/
│   │   └── api.test.js                # Automated API & catalog verification tests
│   ├── uploads/                       # Uploaded logos & scooter images
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── public/
    │   ├── images/                    # Showroom hero & studio scooter images
    │   └── _redirects                 # Netlify SPA routing rule
    ├── src/
    │   ├── components/
    │   │   ├── EnquiryModal.jsx
    │   │   ├── FloatingWhatsApp.jsx
    │   │   ├── Footer.jsx
    │   │   ├── Header.jsx
    │   │   └── Skeletons.jsx
    │   ├── context/
    │   │   ├── ShowroomContext.jsx
    │   │   └── ToastContext.jsx
    │   ├── pages/
    │   │   ├── AdminDashboardPage.jsx
    │   │   ├── AdminLoginPage.jsx
    │   │   ├── BrandPage.jsx
    │   │   ├── HomePage.jsx
    │   │   ├── PrivacyPolicyPage.jsx
    │   │   └── ProductDetailPage.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vercel.json                    # Vercel SPA routing rule
```

---

## Local Setup & Installation

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment Variables

Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/new_india_motors?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_64_char_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@newindiamotors.in
ADMIN_PASSWORD=ChangeMeStrongPassword123!
USE_IN_MEMORY_DB=false
```

Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000
```

### 3. MongoDB Atlas Setup

1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write permissions.
3. Under **Network Access**, allow your development IP (or `0.0.0.0/0` for Render deployment).
4. Copy the connection string into `MONGODB_URI` in `backend/.env`.
5. Run the seed script to populate the verified catalog (Franklin Power+, Warivo, BGAUSS, 3 configurable brand slots, showroom settings, and default admin):

```bash
cd backend
npm run seed
# To reset and re-seed from scratch:
npm run seed -- --force
```

*(Note: When `server.js` starts against an empty database, it also seeds automatically.)*

### 4. Start Frontend & Backend

```bash
# Terminal 1 – Backend API (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 – Frontend App (http://localhost:5173)
cd frontend
npm run dev
```

### 5. Run Verification Tests & Production Build

```bash
# Backend API integration tests
cd backend
npm test

# Frontend production build check
cd ../frontend
npm run build
```

---

## Admin Panel Access

- Navigate to `/admin` (or click **Admin Dashboard** in the footer).
- Sign in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured in `backend/.env`.
- From the dashboard you can:
  - Add, edit, or delete brands and configure brand slots 4–6
  - Upload brand logos and scooter images
  - Add, edit, enable/disable, or delete scooter models, prices, battery specs, ranges, and warranties
  - Configure showroom phone numbers (enabling click-to-call & WhatsApp links), Google Maps URLs, social links, and additional fitting charges
  - Track and update customer enquiries

---

## Deployment Instructions

### Backend on Render

1. Push the repository to GitHub.
2. Create a **New Web Service** on Render pointing to the `backend` root directory.
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Add environment variables in Render Dashboard: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel/Netlify URL), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NODE_ENV=production`.
6. *(Recommended for persistent uploaded images in production)*: Attach a Render Persistent Disk mounted at `/opt/render/project/src/uploads` or use cloud object storage.

### Frontend on Vercel or Netlify

1. Create a new project on **Vercel** or **Netlify** pointing to the `frontend` root directory.
2. Build Command: `npm run build`
3. Output Directory: `dist`
4. Environment Variable: `VITE_API_URL=https://your-render-backend-url.onrender.com`
5. Both `vercel.json` and `public/_redirects` are already included for React Router SPA routes (`/brands/*`, `/products/*`, `/admin`).

