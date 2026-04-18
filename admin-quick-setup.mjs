/**
 * Quick Admin Setup
 * 
 * STEPS:
 * 1. Replace ADMIN_EMAIL with the email to promote
 * 2. Run: node admin-quick-setup.mjs
 * 3. Done!
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, doc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBJ5p2uHnUpBYDWk239GGMx3dpjO7enQBQ",
  authDomain: "reauto-f0639.firebaseapp.com",
  projectId: "reauto-f0639",
  storageBucket: "reauto-f0639.firebasestorage.app",
  messagingSenderId: "161886248309",
  appId: "1:161886248309:web:f2e3e5d5f6b5e5f5e5f5e5",
};

const ADMIN_EMAIL = 'raia40094@gmail.com';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function promoteToAdmin() {
  console.log(`\n🔧 Promoting ${ADMIN_EMAIL} to ADMIN...\n`);

  try {
    // Search for user in Firestore by email
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('email', '==', ADMIN_EMAIL));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      console.log('❌ User not found in Firestore');
      console.log('   Make sure the user has logged in at least once');
      process.exit(1);
    }

    // Get the user document
    const userDoc = querySnapshot.docs[0];
    const userId = userDoc.id;

    console.log(`Found user: ${userId}\n`);

    // Update role to admin
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      role: 'admin',
      updatedAt: new Date(),
    });

    console.log(`✅ SUCCESS! ${ADMIN_EMAIL} is now ADMIN\n`);
    console.log('Next steps:');
    console.log('1. Go to http://localhost:5175/login');
    console.log('2. Log out and log back in');
    console.log('3. You should now see the Admin Dashboard\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

promoteToAdmin();
