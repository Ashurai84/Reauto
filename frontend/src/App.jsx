import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@backend/context/AuthContext';
import { ListingProvider } from '@backend/context/ListingContext';
import Header from './components/Header';
import Home from './pages/Home';
import Upload from './pages/Upload';
import UserDashboard from './pages/UserDashboard';
import LoginPage from './pages/Login';
import SelectIntent from './pages/SelectIntent';
import Marketplace from './pages/Marketplace';
import BuyParts from './pages/BuyParts';
import './index.css';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="text-white text-center">
          <div className="animate-spin mb-4">⚙️</div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Main App Content (after auth is set up)
const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="text-white text-center">
          <div className="animate-spin text-3xl mb-4">⚙️</div>
          <p>Initializing ReAuto AI...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {user && <Header />}
      <main>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" replace />} />
          <Route path="/" element={!user ? <Home /> : <Navigate to="/dashboard" replace />} />

          {/* Protected Routes */}
          <Route
            path="/upload"
            element={
              <ProtectedRoute>
                <Upload />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/select-intent"
            element={
              <ProtectedRoute>
                <SelectIntent />
              </ProtectedRoute>
            }
          />
          <Route
            path="/marketplace"
            element={
              <ProtectedRoute>
                <Marketplace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/buy-parts"
            element={
              <ProtectedRoute>
                <BuyParts />
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <ListingProvider>
          <AppContent />
        </ListingProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
