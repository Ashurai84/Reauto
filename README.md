# 🚗 ReAuto - AI-Powered Vehicle Inspection & Valuation Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen)](https://nodejs.org/)
[![React Version](https://img.shields.io/badge/React-%3E%3D18.0.0-61dafb)](https://react.dev/)

ReAuto is a **production-ready, full-stack platform** that leverages AI-powered computer vision to instantly assess vehicle damage, generate accurate valuations, and streamline the inspection process. Perfect for **auto dealerships, salvage yards, and fleet management companies**.

---

## ✨ Key Features

### 🤖 **AI-Powered Vehicle Analysis**
- Real-time damage detection using Roboflow computer vision
- Severity classification (Minor, Moderate, Severe)
- Automated damage region mapping and reporting
- Machine learning-based valuation predictions

### 📊 **Admin Dashboard**
- Real-time vehicle inspection queue
- AI prediction review interface
- Approve/reject submissions with detailed feedback
- Parts marketplace integration (scrap value maximization)
- Live statistics and trends

### 💳 **User Portal**
- One-click vehicle upload and inspection
- Real-time valuation display
- Inspection status tracking with progress indicators
- Instant offer generation
- Secure payment integration (Razorpay)

### 🔐 **Enterprise Security**
- Firebase Authentication with role-based access
- End-to-end encrypted image uploads
- Firestore security rules with admin verification
- PII protection and GDPR compliance

### ⚡ **Real-Time Updates**
- Firebase Firestore listeners for live data sync
- Real-time admin notifications
- Instant status updates across devices

---

## 🏗️ Tech Stack

### **Frontend**
- **React 18** - UI framework
- **Vite** - Next-gen build tool
- **Tailwind CSS** - Responsive styling
- **Framer Motion** - Smooth animations
- **Firebase SDK** - Real-time database & auth

### **Backend**
- **Node.js + Express** - REST API server
- **Firebase Admin SDK** - Secure backend operations
- **Roboflow API** - AI model serving
- **CORS** - Cross-origin resource sharing

### **Infrastructure**
- **Firebase** - Firestore (NoSQL DB), Authentication, Storage
- **Roboflow** - Custom-trained ML model for car damage detection
- **Cloud Functions** - Serverless processing

### **DevOps**
- **Vite** - HMR and optimized builds
- **dotenv** - Environment variable management
- **Git** - Version control

---

## 📁 Project Structure

```
ReAuto/
├── frontend/                 # React + Vite user portal
│   ├── src/
│   │   ├── pages/           # User Dashboard, Upload, Home, Login
│   │   ├── components/      # Reusable React components
│   │   ├── context/         # Auth context (Firebase)
│   │   └── config/          # Firebase initialization
│   ├── public/              # Static assets
│   ├── .env.example         # Environment template
│   └── vite.config.js       # Vite configuration
│
├── admin/                    # Admin dashboard (React)
│   ├── src/
│   │   ├── pages/           # AdminLogin, AdminDashboard
│   │   ├── components/      # Vehicle cards, inspection UI
│   │   └── config/          # Firebase setup
│   ├── public/
│   ├── .env.example
│   └── vite.config.js
│
├── backend/                  # Node.js Express server
│   ├── src/
│   │   ├── config/          # Firebase Admin SDK
│   │   ├── routes/          # API endpoints
│   │   └── middleware/      # Auth, CORS, error handling
│   ├── server.js            # Main Express app
│   ├── .env.example         # Env template
│   └── package.json
│
├── ai-service/              # Python AI service (optional)
│   ├── venv/                # Python virtual environment
│   └── models/              # ML model files
│
├── docs/                     # Documentation
│   ├── GETTING_STARTED.md   # Setup guide
│   ├── API_REFERENCE.md     # Backend endpoints
│   └── FIREBASE_SETUP.md    # Firebase configuration
│
├── .gitignore               # Git ignore rules
├── .env.example             # Root env template
├── firestore.rules          # Firestore security rules
├── firebase.json            # Firebase config
└── README.md                # This file
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** ≥ 16.0.0
- **npm** or **yarn**
- Firebase project ([create here](https://console.firebase.google.com))
- Roboflow API key ([get here](https://roboflow.com))

### 1️⃣ Clone Repository

```bash
git clone https://github.com/yourusername/reauto.git
cd reauto
```

### 2️⃣ Environment Setup

Copy environment templates and add your credentials:

```bash
# Frontend
cp frontend/.env.example frontend/.env
# Add VITE_FIREBASE_* credentials to frontend/.env

# Backend
cp backend/.env.example backend/.env
# Add Firebase & Roboflow credentials to backend/.env

# Admin
cp admin/.env.example admin/.env
# Add credentials to admin/.env
```

### 3️⃣ Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project or select existing
3. Enable **Authentication** (Email/Password)
4. Enable **Firestore Database** (Start in test mode)
5. Enable **Storage**
6. Download service account JSON key (for backend)
7. Copy your web app credentials to `.env` files

### 4️⃣ Install Dependencies

```bash
# Frontend
cd frontend && npm install

# Backend
cd ../backend && npm install

# Admin
cd ../admin && npm install
```

### 5️⃣ Run Development Servers

```bash
# Terminal 1 - Frontend (http://localhost:5173)
cd frontend && npm run dev

# Terminal 2 - Backend (http://localhost:5000)
cd backend && npm run dev

# Terminal 3 - Admin (http://localhost:5174)
cd admin && npm run dev
```

---

## 🔒 Security & Environment Variables

### ⚠️ CRITICAL: Never commit `.env` files!

All sensitive credentials must be in `.env` (ignored by `.gitignore`).

### Required Environment Variables

**Frontend** (VITE prefixed - accessible in browser):
```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_APP_ID
```

**Backend** (Node.js - server-side only):
```
FIREBASE_PROJECT_ID
FIREBASE_CLIENT_EMAIL
FIREBASE_PRIVATE_KEY
ROBOFLOW_API_KEY
```

---

## 🏭 Build & Deployment

### Frontend Build
```bash
cd frontend
npm run build
# Output: frontend/dist/
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel --prod
```

### Deploy to Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase deploy
```

### Backend Deployment
Deploy to Railway, Render, or Heroku:
```bash
# Ensure all .env variables are set in hosting platform
npm run build  # if applicable
```

---

## 📚 API Reference

### User Endpoints

**POST** `/api/vehicles/upload`
- Upload vehicle images and metadata
- Returns: Vehicle ID, inspection status

**GET** `/api/vehicles/:userId`
- Fetch user's vehicle history
- Returns: Array of vehicles with status

**GET** `/api/predictions/:vehicleId`
- Get AI damage predictions
- Returns: Damage analysis, severity, estimated cost

### Admin Endpoints

**GET** `/api/admin/pending`
- Fetch pending vehicle inspections

**POST** `/api/admin/approve/:vehicleId`
- Approve vehicle valuation

**POST** `/api/admin/reject/:vehicleId`
- Reject with feedback reason

---

## 🔄 Data Flow

```
User Upload → Firebase Storage → Roboflow AI → Predictions → Admin Review → Valuation → Payout
```

1. **User uploads** vehicle images via React portal
2. **Images stored** in Firebase Storage
3. **Backend processes** images with Roboflow AI
4. **Predictions saved** to Firestore
5. **Admin reviews** in dashboard
6. **Valuation generated** and user notified
7. **Payment triggered** on confirmation

---

## 🧪 Testing

```bash
# Frontend tests
cd frontend && npm run test

# Backend tests
cd backend && npm run test

# E2E tests (Playwright)
npm run test:e2e
```

---

## 📋 Checklist Before GitHub Push

- [x] All `.env` files removed from git
- [x] Hardcoded secrets replaced with environment variables
- [x] `.gitignore` updated comprehensively
- [x] `node_modules/` not tracked
- [x] Build directories (`dist/`, `build/`) not tracked
- [x] `.env.example` files provided
- [x] Firebase rules reviewed for security
- [x] Documentation complete
- [x] README with setup instructions

---

## 🤝 Contributing

1. Fork repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

---

## 📝 License

This project is licensed under the **MIT License** - see [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Ashutosh Rai**
- GitHub: [@Ashurai84](https://github.com/Ashurai84)
- Email: [your-email@example.com]

---

## 🙏 Acknowledgments

- **Firebase** for reliable backend infrastructure
- **Roboflow** for AI-powered computer vision
- **Tailwind CSS** for beautiful UI components
- **Framer Motion** for smooth animations

---

## 📞 Support

For issues, questions, or feature requests:
1. Check [existing issues](https://github.com/yourusername/reauto/issues)
2. Create a new issue with detailed description
3. Join our Discord community (if applicable)

---

## 🚀 Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced damage analytics dashboard
- [ ] Automated email notifications
- [ ] Multi-language support
- [ ] Blockchain-based verification
- [ ] API for third-party integrations

---

**Built with ❤️ by Ashutosh Rai**
