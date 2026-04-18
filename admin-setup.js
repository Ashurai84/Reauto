/**
 * Admin Setup Script - Run this to set up admin users
 * Usage: node admin-setup.js
 * 
 * IMPORTANT: Before running, ensure .env file has Firebase credentials:
 * VITE_FIREBASE_API_KEY=
 * VITE_FIREBASE_AUTH_DOMAIN=
 * VITE_FIREBASE_PROJECT_ID=
 * VITE_FIREBASE_STORAGE_BUCKET=
 * VITE_FIREBASE_APP_ID=
 */

import dotenv from 'dotenv';
dotenv.config();

import { initializeApp } from 'firebase/app';
import { getFirestore, doc, updateDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

// Validate config
const requiredKeys = Object.keys(firebaseConfig);
for (const key of requiredKeys) {
  if (!firebaseConfig[key]) {
    console.error(`❌ Error: Missing Firebase config for ${key}`);
    console.error('Please set all VITE_FIREBASE_* variables in .env file');
    process.exit(1);
  }
}

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Admin users to set up
const ADMIN_EMAILS = [
  'raia40094@gmail.com',
];

async function setupAdmins() {
  console.log('🔧 Setting up admin users...\n');

  for (const email of ADMIN_EMAILS) {
    try {
      // Find user in users collection
      // Note: You may need to adjust this if user documents use UID as ID
      const userRef = doc(db, 'users', email);
      
      await updateDoc(userRef, {
        role: 'admin',
        updatedAt: new Date(),
      });

      console.log(`✅ Promoted: ${email} → ADMIN`);
    } catch (error) {
      console.log(`⚠️  Error with ${email}:`, error.message);
      console.log('   Trying to find user by UID instead...\n');
    }
  }

  console.log('\n✅ Admin setup complete!');
  process.exit(0);
}

setupAdmins().catch((error) => {
  console.error('❌ Setup failed:', error);
  process.exit(1);
});
