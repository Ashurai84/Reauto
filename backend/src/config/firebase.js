import { initializeApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence, connectAuthEmulator } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';

/**
 * Firebase Configuration
 * Production credentials for ReAuto AI Platform
 * Supports environment variable overrides for sensitive deployments
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

// Validate all required Firebase config values
const requiredKeys = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'appId'];
for (const key of requiredKeys) {
  if (!firebaseConfig[key]) {
    throw new Error(`Missing Firebase config: VITE_FIREBASE_${key.toUpperCase()}. Check your .env file.`);
  }
}

/**
 * Initialize Firebase Application
 */
const app = initializeApp(firebaseConfig);

/**
 * Initialize Firebase Authentication
 * - Enables local persistence so users stay logged in
 * - Realtime auth state changes
 */
const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence).catch((error) => {
  console.warn('Auth persistence setup failed:', error.code);
});

/**
 * Initialize Firestore Database
 * - Real-time document and collection listeners
 * - Offline support via IndexedDB
 */
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
});
/**
 * Initialize Firebase Storage
 * - Real-time upload/download tracking
 * - Image file storage for vehicle photos
 */
const storage = getStorage(app);

/**
 * Firebase Exports
 * These services support real-time listeners and offline functionality
 */
export { app, auth, db, storage };
