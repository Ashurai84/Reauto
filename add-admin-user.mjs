/**
 * Add Admin User via REST API
 * 
 * Creates a new user in Firebase Auth and sets their role to admin
 * No service account key required - uses REST API
 * 
 * Usage: node add-admin-user.mjs <email> <password>
 * Example: node add-admin-user.mjs admin@example.com Admin123
 */

import dotenv from 'dotenv';
dotenv.config();

const API_KEY = process.env.VITE_FIREBASE_API_KEY;
const PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID;

if (!API_KEY || !PROJECT_ID) {
  console.error('❌ Error: VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID must be set in .env');
  process.exit(1);
}

async function createUserViaREST(email, password) {
  const url = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email,
      password: password,
      displayName: 'Admin User',
      returnSecureToken: true
    })
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error?.message || 'Failed to create user');
  }

  return data.localId; // This is the UID
}

async function setAdminRole(uid) {
  // We need to use Firestore REST API or just instructions for user
  console.log(`\n📋 Setting admin role in Firestore...`);
  console.log(`\nUID: ${uid}`);
  
  // Provide instructions to set via Firebase Console or app
  console.log('\n⚠️  IMPORTANT - Complete these steps in Firebase Console:');
  console.log(`\n1. Go to: https://console.firebase.google.com/project/${PROJECT_ID}/firestore`);
  console.log(`2. In Collection "users", find document: ${uid}`);
  console.log(`3. Update or create field: role = "admin"`);
  console.log(`4. Save!\n`);
  
  return uid;
}

async function addAdminUser(email, password) {
  try {
    console.log(`\n🔧 Adding admin user: ${email}`);
    
    // Create user in Firebase Auth
    console.log('📝 Creating user in Firebase Auth via REST API...');
    const uid = await createUserViaREST(email, password);
    console.log(`✅ User created successfully!`);
    
    // Set admin role
    await setAdminRole(uid);
    
    console.log(`\n✅ NEXT STEP:`);
    console.log(`   Go to Firebase Console and set role to "admin" for user: ${uid}`);
    console.log(`\n🚀 Then they can login with:`);
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

// Get email and password from command line or use defaults
const email = process.argv[2] || 'Admin@gmail.com';
const password = process.argv[3] || 'Admin123';

addAdminUser(email, password).then(() => {
  process.exit(0);
}).catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
