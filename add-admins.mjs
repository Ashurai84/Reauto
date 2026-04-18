import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Read service account key from file (not hardcoded)
const serviceAccountKeyPath = path.join(__dirname, 'backend', 'src', 'config', 'serviceAccountKey.json');
const serviceAccountKey = JSON.parse(fs.readFileSync(serviceAccountKeyPath, 'utf8'));

// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccountKey),
  databaseURL: `https://${serviceAccountKey.project_id}.firebaseio.com`
});

const auth = admin.auth();
const db = admin.firestore();

/**
 * Add or update admin user
 * @param {string} email - Email address
 * @param {string} password - Password for account (can be optional for existing users)
 */
async function addAdmin(email, password) {
  try {
    console.log(`\n🔧 Setting up admin: ${email}...`);

    let uid;
    
    // Try to get existing user
    try {
      const existingUser = await auth.getUserByEmail(email);
      uid = existingUser.uid;
      console.log(`✅ User exists with UID: ${uid}`);
      
      // Update password if provided
      if (password) {
        await auth.updateUser(uid, { password });
        console.log(`✅ Password updated`);
      }
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        // Create new user
        const userRecord = await auth.createUser({
          email,
          password,
          emailVerified: true
        });
        uid = userRecord.uid;
        console.log(`✅ User created with UID: ${uid}`);
      } else {
        throw err;
      }
    }

    // Set admin role in Firestore (real-time)
    const userRef = db.collection('users').doc(uid);
    
    // Use real-time transaction for consistency
    await db.runTransaction(async (transaction) => {
      const doc = await transaction.get(userRef);
      
      if (doc.exists) {
        // Update existing user profile
        transaction.update(userRef, {
          role: 'admin',
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        console.log(`✅ Updated role to admin (existing profile)`);
      } else {
        // Create new user profile
        transaction.set(userRef, {
          uid,
          email,
          displayName: email.split('@')[0],
          role: 'admin',
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          phone: '',
          location: '',
          profilePicture: ''
        });
        console.log(`✅ Created new admin profile in Firestore`);
      }
    });

    console.log(`\n✨ SUCCESS! ${email} is now ADMIN`);
    console.log(`UID: ${uid}`);
    console.log(`\nThey can now log in to: http://localhost:5175/login\n`);
    
    return { uid, email, role: 'admin' };

  } catch (error) {
    console.error(`\n❌ ERROR adding admin ${email}:`, error.message);
    throw error;
  }
}

/**
 * Main function
 */
async function main() {
  try {
    // Admins to add
    const adminsToAdd = [
      { email: 'Admin@gmail.com', password: 'Admin123' },
      { email: 'raia40094@gmail.com', password: null } // Existing user, don't change password
    ];

    console.log('\n========================================');
    console.log('🚀 ReAuto Admin Setup (Real-time)');
    console.log('========================================');

    // Add each admin
    for (const admin of adminsToAdd) {
      await addAdmin(admin.email, admin.password);
    }

    console.log('\n========================================');
    console.log('✅ All admins added successfully!');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Setup failed:', error);
    process.exit(1);
  }
}

// Run
main();
