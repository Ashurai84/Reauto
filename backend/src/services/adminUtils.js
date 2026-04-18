import { doc, updateDoc } from 'firebase/firestore';
import { db } from './config/firebase';

/**
 * Promote a user to admin role
 * Usage: promoteUserToAdmin('raia40094@gmail.com')
 */
export const promoteUserToAdmin = async (email) => {
  try {
    // Find user by email in users collection
    const userRef = doc(db, 'users', email); // Using email as doc ID or find by email
    
    await updateDoc(userRef, {
      role: 'admin',
      updatedAt: new Date()
    });

    console.log(`✅ User ${email} promoted to admin`);
    return true;
  } catch (error) {
    console.error('❌ Error promoting user:', error);
    throw error;
  }
};

// Alternative: If using UID
export const promoteUserToAdminByUID = async (uid) => {
  try {
    const userRef = doc(db, 'users', uid);
    
    await updateDoc(userRef, {
      role: 'admin',
      updatedAt: new Date()
    });

    console.log(`✅ User ${uid} promoted to admin`);
    return true;
  } catch (error) {
    console.error('❌ Error promoting user:', error);
    throw error;
  }
};
