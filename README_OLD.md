# 🚗 ReAuto AI - Intelligent Indian Automotive Secondary Market Platform

A production-grade AI-powered platform for intelligent vehicle evaluation, fraud detection, and smart routing in India's secondhand automotive market.

## ✨ Features

- **AI-Powered Damage Assessment** - Gemini Vision API analyzes vehicle damage from uploaded images
- **Real-time Valuation** - Machine learning-based pricing for Indian market
- **Multi-layer Fraud Detection** - Perceptual hashing, EXIF analysis, and manipulation detection
- **Intelligent Routing** - Automatic categorization: marketplace, human review, or scrap
- **Admin Dashboard** - Real-time queue management and approval workflow with live updates
- **Firebase Backend** - Scalable authentication, Firestore database, and real-time listeners
- **Mobile-Responsive UI** - Modern React interface with Framer Motion animations
- **Real-time Sync** - Live updates across all dashboards and listings

## 🏗️ Monorepo Architecture

```
ReAuto/
├── frontend/          # User-facing React app + landing page
├── admin/             # Admin dashboard React app
├── backend/           # Shared services
│   ├── config/        # Firebase initialization
│   ├── context/       # Auth & Listing contexts (realtime)
│   └── services/      # Gemini AI, fraud detection
├── docs/              # Documentation
└── package.json       # Workspace root
```

## 🚀 Quick Start

### 1. Clone & Install
```bash
cd ReAuto
npm install
```

### 2. Configure Firebase
```bash
# Copy environment template
cp .env.example .env.local

# Add your Firebase credentials (already pre-filled with production values)
```

### 3. Start Development
```bash
# Start all apps in parallel
npm run dev

# Or start individual apps:
cd frontend && npm run dev
cd admin && npm run dev
```

### 4. Build for Production
```bash
npm run build
```

## 📖 Documentation

- [Development Guide](./docs/DEVELOPMENT_GUIDE.md) - Code standards & best practices
- [Setup Guide](./docs/GETTING_STARTED.md) - Detailed setup instructions
- [Architecture](./docs/REAUTO_ARCHITECTURE.md) - System design & technical details
- [Implementation Details](./docs/IMPLEMENTATION_SUMMARY.md) - Complete feature list

## 🔌 Tech Stack

### Frontend & Admin
- React 19.2 + Vite 8 + React Router 7
- Framer Motion (animations) + Lucide React (icons)
- Tailwind CSS (styling)

### Backend Services
- **Firebase Authentication** - Email/password auth with real-time listeners
- **Firestore Database** - Real-time document syncing with offline support
- **Firebase Storage** - Image upload/download with real-time tracking
- **Google Gemini API** - AI damage assessment & valuation
- **Canvas API** - Perceptual hashing for fraud detection

## 🔐 Firebase Real-time Configuration

### Real-time Listeners

The backend provides several real-time listeners in `ListingContext`:

```javascript
// Admin dashboard - live pending listings
const unsubscribe = subscribeToPendingListings((listings) => {
  setListings(listings);
});

// User dashboard - live listings
subscribeToUserListings((listings) => {
  setUserListings(listings);
});

// Marketplace - live approved vehicles
subscribeToMarketplaceListings((listings) => {
  setMarketplaceListings(listings);
});

// Remember to unsubscribe in useEffect cleanup
return () => unsubscribe();
```

### Offline Support

Firestore automatically syncs data when connection is restored:
- IndexedDB caching enabled
- Local persistence for authentication
- Automatic reconciliation on reconnect

## 📱 User Flows

### Vehicle Submission
1. User uploads 4-6 vehicle images
2. System analyzes for fraud (EXIF, manipulation, duplicates)
3. Gemini AI assesses damage and condition
4. AI calculates market valuation
5. Automatic routing: Marketplace → Admin Review → Scrap Valuation

### Admin Review (Real-time)
1. Admin sees pending submissions in real-time queue
2. Reviews AI analysis and damage assessment
3. Approves (marketplace), requests more info, or marks for scrap
4. Changes reflect instantly across all viewers

### User Dashboard (Real-time)
1. User sees their submissions and status in real-time
2. Receives instant updates when admin takes action
3. Views AI analysis and valuation details

## 🔧 Environment Variables

**Frontend & Admin** (`.env.local` in each folder):
```env
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
VITE_FIREBASE_MEASUREMENT_ID
VITE_GEMINI_API_KEY
```

**Current Values** (Production Firebase Project):
- Project ID: `reauto-f0639`
- Auth Domain: `reauto-f0639.firebaseapp.com`
- Storage: `reauto-f0639.firebasestorage.app`

## 🚀 Deployment

### Frontend
```bash
cd frontend
npm run build
# Deploy dist/ to Vercel, Netlify, or Firebase Hosting
```

### Admin Dashboard
```bash
cd admin
npm run build
# Deploy dist/ to separate subdomain
```

### Backend Services
- Firebase services are serverless and auto-scale
- No deployment needed - runs in browser via Firebase SDK

## 📞 Support

For issues, questions, or contributions, please reach out to the development team.

---

**Status**: Production Ready | **Version**: 1.0.0 | **Last Updated**: April 2026
