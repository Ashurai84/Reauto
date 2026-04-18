import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@backend/context/AuthContext';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import './index.css';

// Role-based Protected Route for Admin
const AdminProtectedRoute = ({ children }) => {
  const { user, userRole, loading } = useAuth();

  console.log('🔒 [AdminProtectedRoute] Checking access:', { 
    user: user?.email, 
    userRole, 
    loading 
  });

  // While loading, show loading state
  if (loading) {
    console.log('⏳ [AdminProtectedRoute] Loading role...');
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="text-white text-center">
          <div className="animate-spin text-3xl mb-4">⚙️</div>
          <p>Verifying admin access...</p>
        </div>
      </div>
    );
  }

  // No user logged in
  if (!user) {
    console.warn('⚠️ [AdminProtectedRoute] No user authenticated');
    return <Navigate to="/login" replace />;
  }

  // Check if user has admin role (from Firestore via context)
  if (userRole !== 'admin') {
    console.warn('❌ [AdminProtectedRoute] Access Denied: User role is', userRole, '(not admin)');
    return <Navigate to="/unauthorized" replace />;
  }

  console.log('✅ [AdminProtectedRoute] Access granted - rendering dashboard');
  return children;
};

// Admin App Content
const AdminContent = () => {
  const { user, userRole, loading } = useAuth();

  console.log('📱 [AdminContent] State:', { user: user?.email, userRole, loading });

  if (loading) {
    console.log('⏳ [AdminContent] Loading auth state...');
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="text-white text-center">
          <div className="animate-spin text-3xl mb-4">⚙️</div>
          <p>Loading Admin Panel...</p>
        </div>
      </div>
    );
  }

  return (
    <main>
      <Routes>
        {/* Admin Login Route */}
        <Route 
          path="/login" 
          element={!user ? <AdminLogin /> : <Navigate to="/dashboard" replace />} 
        />

        {/* Admin Dashboard - Role Protected */}
        <Route
          path="/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />

        {/* Unauthorized Access */}
        <Route
          path="/unauthorized"
          element={
            <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 to-slate-800">
              <div className="text-white text-center">
                <h1 className="text-4xl font-black mb-4">Access Denied</h1>
                <p className="text-slate-300">You do not have admin privileges.</p>
                <p className="text-slate-400 text-sm mt-2">Your role: {userRole || 'none'}</p>
                <a href="/login" className="mt-4 inline-block px-6 py-2 bg-emerald-500 hover:bg-emerald-600 rounded-lg font-bold">
                  Back to Login
                </a>
              </div>
            </div>
          }
        />

        {/* Redirect root to dashboard or login */}
        <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />} />
      </Routes>
    </main>
  );
};

// Root App with Auth Provider
const App = () => {
  return (
    <Router>
      <AuthProvider>
        <AdminContent />
      </AuthProvider>
    </Router>
  );
};

export default App;
