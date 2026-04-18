/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { storage } from '../config/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useAuth } from './AuthContext';

const ListingContext = createContext();

export const useListing = () => {
  const context = useContext(ListingContext);
  if (!context) {
    throw new Error('useListing must be used within ListingProvider');
  }
  return context;
};

export const useListings = () => useContext(ListingContext);

export const ListingProvider = ({ children }) => {
  const { user } = useAuth();

  // Create new vehicle listing
  const createListing = async (vehicleData, images) => {
    try {
      if (!user) throw new Error('User not authenticated');
      
      // Upload images to Firebase Storage
      const imageUrls = [];
      
      for (let i = 0; i < images.length; i++) {
        const file = images[i];
        const fileRef = ref(storage, `vehicles/${user.uid}/${Date.now()}_${i}_${file.name}`);
        
        try {
          await uploadBytes(fileRef, file);
          const downloadUrl = await getDownloadURL(fileRef);
          imageUrls.push(downloadUrl);
          console.log(`✅ [ListingContext] Image ${i + 1} uploaded:`, downloadUrl);
        } catch (uploadError) {
          console.error(`⚠️ [ListingContext] Failed to upload image ${i + 1}:`, uploadError);
        }
      }

      // Create listing document
      const listingRef = await addDoc(collection(db, 'vehicles'), {
        userId: user.uid,
        vehicle: vehicleData,
        images: imageUrls,
        status: 'under_review',
        damageAssessment: null,
        valuation: null,
        decision: null,
        aiNotes: '',
        adminNotes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      console.log('✅ [ListingContext] Listing created with', imageUrls.length, 'images');
      return listingRef.id;
    } catch (err) {
      console.error('Error creating listing:', err);
      throw err;
    }
  };

  // Update listing with AI damage assessment
  const updateDamageAssessment = async (listingId, assessment) => {
    try {
      await updateDoc(doc(db, 'vehicles', listingId), {
        damageAssessment: assessment,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error('Error updating damage assessment:', err);
      throw err;
    }
  };

  // Update listing with valuation
  const updateValuation = async (listingId, valuation) => {
    try {
      await updateDoc(doc(db, 'vehicles', listingId), {
        valuation: valuation,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error('Error updating valuation:', err);
      throw err;
    }
  };

  // Update listing status and decision
  const updateListingDecision = async (listingId, decision, status, notes = '') => {
    try {
      await updateDoc(doc(db, 'vehicles', listingId), {
        decision: decision,
        status: status,
        aiNotes: notes,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error('Error updating listing decision:', err);
      throw err;
    }
  };

  // Admin note update
  const addAdminNote = async (listingId, note) => {
    try {
      await updateDoc(doc(db, 'vehicles', listingId), {
        adminNotes: note,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error('Error adding admin note:', err);
      throw err;
    }
  };

  // Final Admin Approval
  const publishFinalOffer = async (listingId, status, finalPrice) => {
    try {
      await updateDoc(doc(db, 'vehicles', listingId), {
        status: status,
        finalPrice: finalPrice,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error('Error publishing final offer:', err);
      throw err;
    }
  };

  // Get user's listings
  const getUserListings = async () => {
    try {
      if (!user) return [];
      const q = query(
        collection(db, 'vehicles'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      console.error('Error fetching user listings:', err);
      throw err;
    }
  };

  // Get all pending listings (for admin)
  const getPendingListings = async () => {
    try {
      const q = query(
        collection(db, 'vehicles'),
        where('status', '==', 'under_review'),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      console.error('Error fetching pending listings:', err);
      throw err;
    }
  };

  // Real-time listener for pending listings (admin dashboard)
  // Returns unsubscribe function to stop listening
  const subscribeToPendingListings = (callback) => {
    try {
      const q = query(
        collection(db, 'vehicles'),
        where('status', '==', 'under_review'),
        orderBy('createdAt', 'desc')
      );
      
      return onSnapshot(q, (snapshot) => {
        const listings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(listings);
      }, (error) => {
        console.error('Error in pending listings listener:', error);
        callback([]); // Return empty array on error
      });
    } catch (err) {
      console.error('Error setting up pending listings listener:', err);
      return () => {}; // Return empty unsubscribe function
    }
  };

  // Real-time listener for user's listings
  const subscribeToUserListings = (callback) => {
    if (!user?.uid) {
      callback([]);
      return () => {};
    }

    try {
      const q = query(
        collection(db, 'vehicles'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      
      return onSnapshot(q, (snapshot) => {
        const listings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(listings);
      }, (error) => {
        console.error('Error in user listings listener:', error);
        callback([]);
      });
    } catch (err) {
      console.error('Error setting up user listings listener:', err);
      return () => {};
    }
  };

  // Real-time listener for marketplace listings (approved only)
  const subscribeToMarketplaceListings = (callback) => {
    try {
      const q = query(
        collection(db, 'vehicles'),
        where('status', '==', 'APPROVED'),
        orderBy('createdAt', 'desc')
      );
      
      return onSnapshot(q, (snapshot) => {
        const listings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(listings);
      }, (error) => {
        console.error('Error in marketplace listings listener:', error);
        callback([]);
      });
    } catch (err) {
      console.error('Error setting up marketplace listener:', err);
      return () => {};
    }
  };

  // Single listing real-time listener
  const subscribeToListing = (listingId, callback) => {
    try {
      const docRef = doc(db, 'vehicles', listingId);
      
      return onSnapshot(docRef, (docSnapshot) => {
        if (docSnapshot.exists()) {
          callback({ id: docSnapshot.id, ...docSnapshot.data() });
        } else {
          callback(null);
        }
      }, (error) => {
        console.error('Error in listing listener:', error);
        callback(null);
      });
    } catch (err) {
      console.error('Error setting up listing listener:', err);
      return () => {};
    }
  };

  // Get all approved listings for marketplace
  const getMarketplaceListings = async () => {
    try {
      const q = query(
        collection(db, 'vehicles'),
        where('status', '==', 'APPROVED'),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      console.error('Error fetching marketplace listings:', err);
      throw err;
    }
  };

  const addListing = async (listing) => {
    try {
      const newListing = {
        id: Date.now().toString(),
        status: 'pending',
        timestamp: new Date().toISOString(),
        finalPrice: null,
        finalCondition: null,
        ...listing
      };
      // Support both Firebase and local storage approaches
      return newListing;
    } catch (err) {
      console.error('Error adding listing:', err);
      throw err;
    }
  };

  const updateListing = async (id, updates) => {
    try {
      await updateDoc(doc(db, 'vehicles', id), {
        ...updates,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error('Error updating listing:', err);
      throw err;
    }
  };

  const deleteListing = async (id) => {
    try {
      await updateDoc(doc(db, 'vehicles', id), {
        status: 'DELETED',
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error('Error deleting listing:', err);
      throw err;
    }
  };

  const value = {
    // Async fetching methods
    createListing,
    updateDamageAssessment,
    updateValuation,
    updateListingDecision,
    publishFinalOffer,
    addAdminNote,
    getUserListings,
    getPendingListings,
    getMarketplaceListings,
    addListing,
    updateListing,
    deleteListing,
    
    // Real-time listener methods (returns unsubscribe function)
    subscribeToPendingListings,      // For admin dashboard - live updates
    subscribeToUserListings,          // For user dashboard - live updates
    subscribeToMarketplaceListings,   // For marketplace - live updates
    subscribeToListing                // For single listing detail - live updates
  };

  return <ListingContext.Provider value={value}>{children}</ListingContext.Provider>;
};
