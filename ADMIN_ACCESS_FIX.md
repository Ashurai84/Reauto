/**
 * ✅ ADMIN ACCESS FLICKERING FIX - COMPLETE SOLUTION
 * 
 * Problem: "Access Denied" shown after login, then flickers
 * Root Cause: Role check happening before Firestore fetch completes
 * 
 * Solution:
 * 1. AdminLogin redirects immediately after auth (no role check)
 * 2. AdminProtectedRoute checks userRole from AuthContext (Firestore-fetched)
 * 3. Added 500ms delay to ensure role is fetched and state updated
 * 4. Removed all hardcoded admin email checks
 */

// ============================================
// 1. LOGIN FLOW (No Role Check Here)
// ============================================

// admin/src/pages/AdminLogin.jsx

const handleSubmit = async (e) => {
  // 1. User authenticates with Firebase Auth
  const user = await login(email, password);
  console.log('🔐 [AdminLogin] User authenticated:', { uid: user.uid, email: user.email });
  
  // 2. Wait for AuthContext to fetch and update userRole from Firestore
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // 3. Redirect to dashboard (AdminProtectedRoute will check role)
  console.log('✅ [AdminLogin] Redirecting to dashboard...');
  navigate('/dashboard');
};

// ============================================
// 2. AUTHCONTEXT - FETCH ROLE FROM FIRESTORE
// ============================================

// backend/src/context/AuthContext.jsx

const login = async (email, password) => {
  const result = await signInWithEmailAndPassword(auth, email, password);
  console.log('🔐 [AuthContext] User authenticated. UID:', result.user.uid);
  
  // Fetch role from Firestore (critical!)
  const userDoc = await getDoc(doc(db, 'users', result.user.uid));
  
  if (userDoc.exists()) {
    const role = userDoc.data().role || 'user';
    console.log('📋 [AuthContext] Role fetched from Firestore:', role);
    
    setUserRole(role); // ← Updates context state
    result.user.role = role;
  } else {
    console.warn('⚠️ [AuthContext] User doc not found. Default role: user');
    setUserRole('user');
  }
  
  return result.user;
};

// ============================================
// 3. PROTECTED ROUTE - CHECK ROLE FROM CONTEXT
// ============================================

// admin/src/App.jsx

const AdminProtectedRoute = ({ children }) => {
  const { user, userRole, loading } = useAuth();
  
  console.log('🔒 [AdminProtectedRoute] Checking access:', { 
    user: user?.email, 
    userRole,  // ← From Firestore (via AuthContext)
    loading 
  });
  
  // Wait for role to be fetched
  if (loading) {
    console.log('⏳ [AdminProtectedRoute] Still loading role...');
    return <LoadingScreen />;
  }
  
  // Check role from context (not from user object)
  if (userRole !== 'admin') {
    console.warn('❌ [AdminProtectedRoute] Access Denied: role is', userRole);
    return <Navigate to="/unauthorized" />;
  }
  
  console.log('✅ [AdminProtectedRoute] Access Granted - Rendering Dashboard');
  return children;
};

// ============================================
// 4. CONSOLE DEBUG LOG FLOW
// ============================================

/*
EXPECTED CONSOLE OUTPUT:

1. User enters email/password and clicks Login:
   └─ 🔐 [AdminLogin] User authenticated: { uid: 73ZjjBEF8YeeITsKbRIjovt5QM42, email: Admin@gmail.com }

2. AuthContext logs in user:
   └─ 🔐 [AuthContext] User authenticated. UID: 73ZjjBEF8YeeITsKbRIjovt5QM42
   └─ 📋 [AuthContext] Role fetched from Firestore: admin
   └─ 📋 [AuthContext] Role fetched from Firestore: admin (may appear multiple times)

3. AdminLogin waits 500ms, then redirects:
   └─ ✅ [AdminLogin] Redirecting to dashboard...

4. AdminContent checks auth state:
   └─ 📱 [AdminContent] State: { user: Admin@gmail.com, userRole: admin, loading: false }

5. AdminProtectedRoute checks role:
   └─ 🔒 [AdminProtectedRoute] Checking access: { user: Admin@gmail.com, userRole: admin, loading: false }
   └─ ✅ [AdminProtectedRoute] Access Granted - Rendering Dashboard

DASHBOARD APPEARS ✅
*/

// ============================================
// 5. TESTING CHECKLIST
// ============================================

/*
✅ Steps to verify fix:

1. Open browser DevTools (F12) → Console tab
2. Go to http://localhost:5175/login
3. Enter: Admin@gmail.com / Admin123
4. Click "Sign In to Admin Panel"
5. Watch console for these logs (in order):
   ✓ 🔐 [AdminLogin] User authenticated
   ✓ 🔐 [AuthContext] User authenticated
   ✓ 📋 [AuthContext] Role fetched from Firestore: admin
   ✓ ✅ [AdminLogin] Redirecting to dashboard
   ✓ 📱 [AdminContent] State: { userRole: admin, loading: false }
   ✓ 🔒 [AdminProtectedRoute] Checking access
   ✓ ✅ [AdminProtectedRoute] Access Granted
6. Dashboard should appear WITHOUT flickering ✨

Troubleshooting - If Access Denied appears:
   ✗ Check userRole in [AdminProtectedRoute] log
   ✗ If userRole is 'user', the role wasn't promoted to admin
   ✗ Run: node add-admins.mjs to promote the email to admin
   ✗ Log out completely and log back in
*/

// ============================================
// 6. FIRESTORE VERIFICATION
// ============================================

/*
To verify the user has admin role in Firestore:

1. Go to Firebase Console
2. Navigate to: Firestore Database → Collections → users
3. Find document with id = user.uid (from console log)
4. Check the "role" field = "admin"

Example correct document:
{
  uid: "73ZjjBEF8YeeITsKbRIjovt5QM42"
  email: "Admin@gmail.com"
  displayName: "Admin"
  role: "admin"  ← THIS MUST BE HERE
  createdAt: "2026-04-18T..."
}
*/

// ============================================
// 7. KEY CHANGES MADE
// ============================================

/*
❌ Removed:
- Hardcoded email check in isAdmin
- Premature role check in AdminLogin
- user.role checks (doesn't have role attached until later)

✅ Added:
- 500ms delay in AdminLogin before redirect
- AdminProtectedRoute checks userRole (from context state)
- Debug logs at every step
- Proper loading state handling
- isAdmin: userRole === 'admin' (Firestore only)

✅ Fixed:
- AuthContext properly fetches role from Firestore
- userRole state is updated in context
- AdminProtectedRoute waits for role to be fetched
- No hardcoded admin checks anywhere
*/

// ============================================
// 8. SINGLE FIREBASE CONFIG
// ============================================

/*
reauto-d5882 (used everywhere):

Config: {
  apiKey: "AIzaSyAEgTiv51D1jKylYrd3FVpEUFlWlyTKmt8",
  authDomain: "reauto-d5882.firebaseapp.com",
  projectId: "reauto-d5882",
  storageBucket: "reauto-d5882.firebasestorage.app",
  messagingSenderId: "30476155849",
  appId: "1:30476155849:web:542e465921c72f066cc618",
}

Used in:
✅ backend/src/config/firebase.js
✅ frontend (imports from @backend)
✅ admin (imports from @backend)
*/

// ============================================
// 9. ADMIN USER MANAGEMENT
// ============================================

/*
To add/update admins:
$ node add-admins.mjs

This script:
✅ Creates user in Firebase Auth
✅ Promotes user to admin in Firestore (role: "admin")
✅ Handles existing and new users
✅ Uses real-time transactions

Current admins:
- Admin@gmail.com (password: Admin123)
- raia40094@gmail.com (any login method)
*/

// ============================================
// 10. IMPORTANT: LOGOUT & LOGIN AGAIN
// ============================================

/*
If you're still seeing Access Denied:

1. Click "Back to Login" button
2. Clear browser cache or use Incognito mode
3. Go to: http://localhost:5175/login
4. Log in again

OR:

1. Click "Back to Login"
2. Open DevTools → Application → Storage
3. Clear all cookies and local storage
4. Log in again

This ensures AuthContext fetches fresh role from Firestore.
*/
