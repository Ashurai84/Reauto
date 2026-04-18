import React, { useState } from 'react';
import { useAuth } from '@backend/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogIn, AlertCircle, ShieldCheck, Eye, EyeOff, Mail } from 'lucide-react';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      
      console.log('� [AdminLogin] User authenticated:', { uid: user.uid, email: user.email });
      console.log('📋 [AdminLogin] User.role from object:', user?.role);
      
      // Small delay to ensure AuthContext state is updated with role from Firestore
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Don't check user.role - let the next page check context's userRole
      console.log('✅ [AdminLogin] Login successful. Redirecting to dashboard...');
      navigate('/dashboard');
    } catch (err) {
      console.error('❌ [AdminLogin] Login error:', err);
      setError(err.message || 'Invalid email or password');
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);

    try {
      const user = await loginWithGoogle();
      
      console.log('🔐 [AdminLogin] Google user authenticated:', { uid: user.uid, email: user.email });
      
      // Small delay to ensure AuthContext state is updated with role from Firestore
      await new Promise(resolve => setTimeout(resolve, 500));
      
      console.log('✅ [AdminLogin] Google login successful. Redirecting to dashboard...');
      navigate('/dashboard');
    } catch (err) {
      console.error('❌ [AdminLogin] Google login error:', err);
      setError(err.message || 'Google sign-in failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-950 flex items-center justify-center px-4 py-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute top-0 -left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
      <div className="absolute top-40 -right-40 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>

      <div className="w-full max-w-md relative z-10">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <img src="/logo.png" alt="ReAuto" className="w-12 h-12" />
            <h1 className="text-4xl font-black bg-gradient-to-r from-green-400 to-green-500 bg-clip-text text-transparent tracking-tight">ReAuto</h1>
          </div>
          <p className="text-xl font-bold text-white mb-2">Admin Panel</p>
          <p className="text-green-300 text-sm font-medium">Secure administrative access</p>
        </div>

        {/* Login Card */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl p-8 space-y-7">
          
          {/* Error Alert */}
          {error && (
            <div className="bg-red-500/20 border border-red-400/50 backdrop-blur-sm rounded-xl p-4 flex gap-3 animate-in fade-in">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-200 text-sm font-medium">Access Denied</p>
                <p className="text-red-300 text-xs mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Email Input */}
            <div className="space-y-2.5">
              <label className="block text-sm font-semibold text-white">Email Address</label>
              <div className="relative group">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@reauto.com"
                  className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 backdrop-blur-sm transition-all duration-300 font-medium"
                  required
                />
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/0 via-indigo-600/0 to-purple-600/0 rounded-xl opacity-0 group-focus-within:opacity-20 transition-opacity duration-300 pointer-events-none"></div>
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2.5">
              <label className="block text-sm font-semibold text-white">Password</label>
              <div className="relative group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 backdrop-blur-sm transition-all duration-300 font-medium pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white/80 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/0 via-indigo-600/0 to-purple-600/0 rounded-xl opacity-0 group-focus-within:opacity-20 transition-opacity duration-300 pointer-events-none"></div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-8 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500 disabled:from-slate-600 disabled:via-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all duration-300 flex justify-center items-center gap-2.5 shadow-lg hover:shadow-xl active:scale-95 disabled:active:scale-100"
            >
              {loading ? (
                <>
                  <div className="animate-spin">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </div>
                  <span>Verifying Access...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>Sign In to Admin Panel</span>
                </>
              )}
            </button>

            {/* Divider */}
            <div className="relative flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-gradient-to-r from-white/0 via-white/20 to-white/0"></div>
              <span className="text-white/50 text-xs font-medium px-2">OR</span>
              <div className="flex-1 h-px bg-gradient-to-r from-white/0 via-white/20 to-white/0"></div>
            </div>

            {/* Google Login Button */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-3.5 bg-white/10 hover:bg-white/20 disabled:bg-slate-600 border border-white/20 hover:border-white/40 disabled:border-slate-500 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all duration-300 flex justify-center items-center gap-3 shadow-lg hover:shadow-xl active:scale-95 disabled:active:scale-100"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              <span>Continue with Google</span>
            </button>
          </form>

          {/* Info Box */}
          <div className="bg-indigo-500/20 border border-indigo-400/30 backdrop-blur-sm rounded-xl p-4">
            <p className="text-indigo-100 text-xs leading-relaxed">
              <span className="font-semibold">Secure Access:</span> Only users with admin privileges can access this panel. Contact your administrator if you need access.
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-white/40 text-xs mt-8 font-medium">
          ReAuto Admin Panel © 2026 • Powered by Firebase
        </p>
      </div>

      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default AdminLogin;
