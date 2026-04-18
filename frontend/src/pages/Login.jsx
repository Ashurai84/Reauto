import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, AlertCircle, CheckCircle, Loader, ArrowLeft, Lock, Mail, User } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@backend/context/AuthContext';

const LOGIN_MODE = 'LOGIN';
const SIGNUP_MODE = 'SIGNUP';

const LoginPage = () => {
  const [mode, setMode] = useState(LOGIN_MODE);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [resetSent, setResetSent] = useState(false);

  const { login, register, loginWithGoogle, resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (mode === LOGIN_MODE) {
        await login(email, password);
        setSuccess('Login successful. Redirecting...');
        setTimeout(() => navigate('/select-intent'), 1000);
      } else {
        if (!displayName.trim()) {
          setError('Please enter your full name');
          setLoading(false);
          return;
        }
        await register(email, password, displayName);
        setSuccess('Account created. Redirecting...');
        setTimeout(() => navigate('/select-intent'), 1000);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      if (!success) setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await loginWithGoogle();
      setSuccess('Google login successful.');
      setTimeout(() => navigate('/select-intent'), 1000);
    } catch (err) {
      setError('Google Sign-In failed. Please try again.');
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email.trim()) {
      setError('Please enter your email address to reset password.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await resetPassword(email);
      setSuccess('Password reset link sent to your email.');
      setResetSent(true);
    } catch (err) {
      setError(err.message || 'Failed to send password reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row overflow-hidden font-sans">
      
      {/* 
        LEFT SIDE: Clean Visual Showcase
      */}
      <div className="hidden md:flex w-1/2 relative bg-gray-900 overflow-hidden items-center justify-center p-12 shrink-0">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 z-0 bg-black"
        >
          {/* Mandatory Dark Gradient Overlay for Readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(0,0,0,0.6)] to-[rgba(0,0,0,0.4)] z-10" />
          
          {/* Subtle Horizontal AI Scan Line */}
          <motion.div
            animate={{ left: ['-5%', '105%'] }}
            transition={{ duration: 6, ease: "linear", repeat: Infinity }}
            className="absolute top-0 bottom-0 w-[1px] bg-[#16A34A] z-20 shadow-[0_0_15px_1px_#16A34A] opacity-60 mix-blend-screen"
          />

          <motion.video 
            autoPlay 
            muted 
            loop 
            playsInline
            animate={{ scale: [1.05, 1.1, 1.05] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="w-full h-full object-cover relative z-0"
            poster="https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=2000"
          >
            <source src="/bmw.mp4" type="video/mp4" />
          </motion.video>
        </motion.div>

        {/* Single Subdued Floating Indicator */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8 }}
          className="absolute top-10 left-10 bg-white/90 backdrop-blur border border-gray-100 p-4 rounded-xl shadow-lg z-20 flex flex-col"
        >
          <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-1">Estimated Asset Value</span>
          <span className="text-xl font-black text-gray-900">₹1.85L - ₹2.40L</span>
        </motion.div>

        {/* Headline block */}
        <div className="relative z-30 w-full max-w-lg mt-auto mb-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}>
            <h1 className="text-4xl lg:text-5xl font-extrabold text-white leading-tight mb-4 tracking-tight">
              Unlock Your Vehicle's <br/> Hidden Value
            </h1>
            <p className="text-lg text-gray-300 font-medium leading-relaxed max-w-md">
              Access real-time offers and manage your listings securely from your dashboard.
            </p>
          </motion.div>
        </div>
      </div>

      {/* 
        RIGHT SIDE: Simple Application Form 
      */}
      <div className="w-full md:w-1/2 relative flex flex-col items-center justify-center p-8 md:p-16 z-10 bg-white min-h-screen">
        
        <Link to="/" className="absolute top-8 left-8 flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        {/* Form Container */}
        <div className="w-full max-w-[400px]">
          
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
              {mode === LOGIN_MODE ? 'Welcome Back' : 'Create an Account'}
            </h2>
            <p className="text-sm font-medium text-gray-500">
              {mode === LOGIN_MODE ? 'Enter your details to access your dashboard.' : 'Sign up to start maximizing your vehicle returns.'}
            </p>
          </div>

          {/* Simple Toggle */}
          <div className="flex bg-gray-100 p-1 rounded-xl mb-8">
            {[LOGIN_MODE, SIGNUP_MODE].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(null); }}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                  mode === m ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {m === LOGIN_MODE ? 'Log In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            <AnimatePresence mode="popLayout">
              {mode === SIGNUP_MODE && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-1.5"
                >
                  <label className="text-xs font-bold text-gray-700">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A] transition-colors"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A] transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-3 bg-white border border-gray-300 rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {mode === LOGIN_MODE && (
                <div className="flex justify-end pt-1">
                  <button type="button" onClick={handleResetPassword} className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors">
                    Forgot Password?
                  </button>
                </div>
              )}
            </div>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="bg-red-50 border border-red-200 p-3 rounded-lg flex items-start gap-2 mt-4">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <p className="text-sm font-medium text-red-800">{error}</p>
                  </div>
                </motion.div>
              )}
              {success && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg flex items-start gap-2 mt-4">
                    <CheckCircle className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                    <p className="text-sm font-medium text-emerald-800">{success}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              disabled={loading}
              type="submit"
              className="w-full mt-6 bg-[#16A34A] hover:bg-[#15803d] disabled:opacity-70 text-white font-bold py-3.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {loading ? <Loader className="w-5 h-5 animate-spin" /> : mode === LOGIN_MODE ? 'Continue' : 'Create Account'}
            </button>
          </form>

          <div className="mt-8 mb-8 flex items-center justify-center gap-4">
            <div className="h-px w-full bg-gray-200" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider shrink-0">Or continue with</span>
            <div className="h-px w-full bg-gray-200" />
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 font-bold py-3.5 px-4 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-3"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Google
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
