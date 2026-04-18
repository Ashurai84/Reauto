/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, getDoc, setDoc, collection, where, query, getDocs } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null); // 'user' or 'admin'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      try {
        if (authUser) {
          setUser(authUser);
          
          // Fetch user role from Firestore
          const userDocRef = doc(db, 'users', authUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            setUserRole(userDoc.data().role || 'user');
          } else {
            // Create default user profile if doesn't exist
            await setDoc(userDocRef, {
              uid: authUser.uid,
              email: authUser.email,
              displayName: authUser.displayName || 'User',
              role: 'user',
              createdAt: new Date().toISOString(),
              phone: '',
              location: ''
            });
            setUserRole('user');
          }
        } else {
          setUser(null);
          setUserRole(null);
        }
      } catch (err) {
        console.error('Error setting up user:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Register new user
  const register = async (email, password, displayName) => {
    try {
      setError(null);
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update profile
      await updateProfile(result.user, { displayName });
      
      // Create user document
      await setDoc(doc(db, 'users', result.user.uid), {
        uid: result.user.uid,
        email: result.user.email,
        displayName: displayName,
        role: 'user', // Default role
        createdAt: new Date().toISOString(),
        phone: '',
        location: '',
        profilePicture: ''
      });
      
      setUser(result.user);
      setUserRole('user');
      return result.user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Login
  const login = async (email, password) => {
    try {
      setError(null);
      const result = await signInWithEmailAndPassword(auth, email, password);
      
      console.log('🔐 Login successful. UID:', result.user.uid);
      setUser(result.user);
      
      // Fetch role from Firestore with proper error handling
      const userDocRef = doc(db, 'users', result.user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const fetchedRole = userDoc.data().role || 'user';
        console.log('📋 Role fetched from Firestore:', fetchedRole);
        setUserRole(fetchedRole);
        
        // Attach role to user object for easy access
        result.user.role = fetchedRole;
      } else {
        console.warn('⚠️ User document not found in Firestore. Setting default role: user');
        setUserRole('user');
        result.user.role = 'user';
      }
      
      return result.user;
    } catch (err) {
      console.error('❌ Login error:', err.code, err.message);
      setError(err.message);
      throw err;
    }
  };

  // Google Login
  const loginWithGoogle = async () => {
    try {
      setError(null);
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      console.log('🔐 Google login successful. UID:', result.user.uid);
      setUser(result.user);
      
      const userDocRef = doc(db, 'users', result.user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const fetchedRole = userDoc.data().role || 'user';
        console.log('📋 Role fetched from Firestore:', fetchedRole);
        setUserRole(fetchedRole);
        result.user.role = fetchedRole;
      } else {
        console.warn('⚠️ New Google user. Creating default profile with role: user');
        // Create new user profile for first-time Google login
        await setDoc(userDocRef, {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName || 'User',
          role: 'user',
          createdAt: new Date().toISOString(),
          phone: '',
          location: '',
          profilePicture: result.user.photoURL || ''
        });
        setUserRole('user');
        result.user.role = 'user';
      }
      
      return result.user;
    } catch (err) {
      console.error('❌ Google login error:', err.code, err.message);
      setError(err.message);
      throw err;
    }
  };

  // Reset Password
  const resetPassword = async (email) => {
    try {
      setError(null);
      await sendPasswordResetEmail(auth, email);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Logout
  const logout = async () => {
    try {
      setError(null);
      await signOut(auth);
      setUser(null);
      setUserRole(null);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Set user as admin (admin-only operation)
  const promoteToAdmin = async (userId) => {
    try {
      await setDoc(doc(db, 'users', userId), { role: 'admin' }, { merge: true });
      if (user?.uid === userId) {
        setUserRole('admin');
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Get all admins
  const getAdmins = async () => {
    try {
      const q = query(collection(db, 'users'), where('role', '==', 'admin'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const value = {
    user,
    userRole,
    loading,
    error,
    register,
    login,
    loginWithGoogle,
    resetPassword,
    logout,
    promoteToAdmin,
    getAdmins,
    isAdmin: userRole === 'admin', // ✅ Only check Firestore role field
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
