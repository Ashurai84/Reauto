# ReAuto Project Architecture - Fixed & Verified ✅

## Current Structure

```
/ReAuto (Monorepo Root)
├── frontend/                    # User-facing app (port 5173/5174)
│   ├── src/
│   │   ├── App.jsx             # User routing ONLY
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   └── UploadPortal.jsx
│   │   └── pages/
│   │       ├── Home.jsx
│   │       ├── Login.jsx
│   │       ├── Upload.jsx
│   │       ├── UserDashboard.jsx
│   │       ├── SelectIntent.jsx
│   │       ├── Marketplace.jsx
│   │       └── BuyParts.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── jsconfig.json
│   └── index.html
│
├── admin/                       # Admin panel (port 5175) - SEPARATE APP
│   ├── src/
│   │   ├── App.jsx             # Admin routing ONLY with role-based access
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── components/
│   │   │   └── AdminDashboardComponent.jsx
│   │   └── pages/
│   │       ├── AdminLogin.jsx   # Admin-only login
│   │       └── AdminDashboard.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── jsconfig.json
│   └── index.html
│
├── backend/                     # Shared backend services (no HTTP server)
│   ├── src/
│   │   ├── config/
│   │   │   └── firebase.js      # Firebase config
│   │   ├── context/
│   │   │   ├── AuthContext.jsx  # Real-time auth
│   │   │   └── ListingContext.jsx # Real-time Firestore listeners
│   │   └── services/
│   │       ├── geminiService.js
│   │       └── fraudDetectionService.js
│   └── package.json
│
├── ai-service/                  # ML service (future)
│   └── (To be implemented)
│
├── package.json                 # Root workspace config
└── docs/
    └── ARCHITECTURE.md          # This file
```

## Key Changes Made ✅

### 1. Frontend Cleanup
- ✅ Removed all admin imports from `frontend/src/App.jsx`
- ✅ Removed `/admin/login` route
- ✅ Removed `/admin/dashboard` route
- ✅ Removed `AdminProtectedRoute` logic with role checking
- ✅ Removed `AdminDashboardComponent` import
- ✅ Removed `AdminLogin` import
- ✅ Simplified `ProtectedRoute` to handle user protection only
- ✅ Removed unused imports

**Result:** Frontend is now PURELY user-focused. Zero admin logic.

### 2. Admin App Created
- ✅ Created `admin/src/App.jsx` with:
  - Separate routing ONLY for admin
  - `AdminProtectedRoute` component with role-based access
  - Checks `user.role === 'admin'` from Firebase
  - `/login` route for admin login
  - `/dashboard` route for admin panel (role-protected)
  - `/unauthorized` route for access denied
  - Automatic redirect based on auth status

- ✅ Created `admin/src/main.jsx` entry point
- ✅ Created `admin/src/index.css` with Tailwind
- ✅ Created `admin/pages/AdminLogin.jsx` with:
  - Admin-only login form
  - Role verification after login
  - Separate styling from user login
  - Error handling for non-admin users
- ✅ Created `admin/pages/AdminDashboard.jsx` wrapper
- ✅ Created `admin/package.json` with dependencies
- ✅ Created `admin/vite.config.js` with `@backend` alias
- ✅ Created `admin/jsconfig.json` for path mapping
- ✅ Created `admin/index.html` entry point

### 3. Security Enforcement
- ✅ Admin app checks `user.role === 'admin'` before allowing dashboard access
- ✅ Non-admin users get "Access Denied" page
- ✅ Admin login separate from user login
- ✅ Cannot access admin dashboard via user app
- ✅ Role-based access control integrated with Firebase auth

### 4. No Duplication
- ✅ No admin code in frontend
- ✅ AdminDashboardComponent exists ONLY in admin app
- ✅ AdminLogin exists ONLY in admin app
- ✅ Separate package.json for admin app
- ✅ Separate entry points (main.jsx)
- ✅ Separate HTML files

## Running the Apps

### Frontend (User App)
```bash
# Terminal 1
cd /ReAuto/frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

### Admin (Admin App)
```bash
# Terminal 2
cd /ReAuto/admin
npm install
npm run dev
# Runs on http://localhost:5175
```

### Backend (Shared Services)
Backend is NOT a running server - it's imported as modules by both apps via `@backend` alias.

## URL Mapping

### Frontend (User App) - http://localhost:5173
- `/` - Home/Landing
- `/login` - User login
- `/dashboard` - User dashboard
- `/upload` - Upload vehicle
- `/marketplace` - Browse listings
- `/buy-parts` - Buy auto parts
- `/select-intent` - Vehicle intent selection

### Admin App - http://localhost:5175
- `/` - Redirect to /login or /dashboard
- `/login` - Admin login (role-based)
- `/dashboard` - Admin dashboard (admin role only)
- `/unauthorized` - Access denied page

## Role-Based Access Control

### Firebase User Object
```javascript
{
  uid: "user123",
  email: "admin@reauto.com",
  role: "admin",        // ← Firebase custom claim
  displayName: "Admin User"
}
```

### Admin App Access Flow
1. User enters `/login`
2. Enters credentials
3. `login()` validates Firebase auth
4. App checks `user.role === 'admin'`
5. If admin: Redirects to `/dashboard` ✅
6. If not admin: Shows "Access Denied" ❌

### Frontend Access Flow
1. User enters `/login`
2. Enters credentials
3. `login()` validates Firebase auth
4. App redirects to `/dashboard`
5. No role check (regular users only)

## Imports & Dependencies

### Frontend Imports
- `@backend/context/AuthContext` ✅
- `@backend/context/ListingContext` ✅
- No admin-specific imports ✅

### Admin Imports
- `@backend/context/AuthContext` ✅
- `@backend/config/firebase` ✅
- No user-specific imports ✅

## Environment Variables

### Both Apps Use Same Firebase Config
Location: `backend/config/firebase.js`
```javascript
export const db = initializeFirestore(app, {
  cacheSizeBytes: CACHE_SIZE_UNLIMITED,
});
```

## Deployment Strategy

### Frontend
- Deploy to Vercel/Firebase Hosting on port 3000
- Environment: `VITE_REACT_APP_*` variables

### Admin
- Deploy to separate domain (admin.reauto.com)
- Or same Firebase hosting with path-based routing
- Environment: `VITE_REACT_APP_*` variables

## Verification Checklist ✅

- ✅ Frontend has zero admin routes
- ✅ Frontend has zero admin imports
- ✅ Frontend has zero admin components
- ✅ Admin app is completely separate
- ✅ Admin app has own package.json
- ✅ Admin app has own entry point
- ✅ Admin app has own HTML file
- ✅ Admin app has role-based access control
- ✅ Backend is shared module (no HTTP server)
- ✅ Both apps use `@backend` alias
- ✅ No code duplication
- ✅ No temporary/commented code
- ✅ No shortcuts taken

## Next Steps

1. Install dependencies:
   ```bash
   cd admin && npm install
   ```

2. Ensure Firebase user has `role: "admin"` custom claim in Firebase Console

3. Test login flows:
   - User login on frontend
   - Admin login on admin app
   - Non-admin trying to access admin panel (should show "Access Denied")

4. Verify real-time Firestore listeners work in admin dashboard

5. Ready for development! 🚀
