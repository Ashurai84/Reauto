import express from 'express';
import multer from 'multer';
import cors from 'cors';
import axios from 'axios';
import dotenv from 'dotenv';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Load Environment variables securely
dotenv.config();

// Attempt to Initialize Firebase Admin SDK for Database Persistence
let db;
try {
  // Uses GOOGLE_APPLICATION_CREDENTIALS automatically if present
  initializeApp();
  db = getFirestore();
  console.log("Firebase Admin Initialized Successfully");
} catch (e) {
  console.warn("Firebase Admin Initialization Check:", e.message);
}

const app = express();
app.use(cors());
app.use(express.json());

// In-Memory buffering constraint -> No images written to physical disk
const upload = multer({ storage: multer.memoryStorage() });

/**
 * Helper abstraction specifically hitting the precise Roboflow Model
 * @param {string} base64Image - Encoded raw binary stream
 * @returns {Promise<Array>} predictions - The bounding boxes JSON response
 */
const getCarDamagePredictions = async (base64Image) => {
  // Using explicit API Key routing natively avoiding FE exposure
  const ROBOFLOW_API_KEY = process.env.ROBOFLOW_API_KEY;
  if (!ROBOFLOW_API_KEY) {
    throw new Error('ROBOFLOW_API_KEY is not set. Check your .env file.');
  }
  const ROBOFLOW_URL = `https://serverless.roboflow.com/car-damage-detection-0nonh-tqwry/2?api_key=${ROBOFLOW_API_KEY}`;
  
  const response = await axios({
    method: "POST",
    url: ROBOFLOW_URL,
    data: base64Image,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    }
  });

  return response.data.predictions;
};

// POST Endpoint for analyzing car damage
app.post('/api/analyze-car', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "No physical image attachment detected" });
    }

    // Extract listingId if we are updating an existing UI workflow
    const { userId, listingId } = req.body;

    // Convert Buffer directly to base64 encoding (in-memory)
    const base64Image = req.file.buffer.toString('base64');

    // Call Roboflow
    const predictions = await getCarDamagePredictions(base64Image);

    // Save Strictly Predictions JSON back to Firestore
    if (db) {
        if (listingId && listingId !== 'null' && listingId !== 'undefined') {
          // Modify existing queue row
          await db.collection('vehicles').doc(listingId).update({
            predictions: predictions,
            status: "under_review",
            updatedAt: new Date()
          });
        } else {
          // Creating a new row if none passed natively
          await db.collection('vehicles').add({
            userId: userId || 'anonymous',
            predictions: predictions,
            status: "under_review",
            createdAt: new Date(),
            updatedAt: new Date()
          });
        }
    } else {
       console.warn("DB connection skipped or not authenticated for server. Predictions evaluated strictly via REST.");
    }

    // Output mapped success response per requirements
    // Return NO images back, only final predictions array
    res.status(200).json({
      success: true,
      predictions: predictions,
      status: "under_review"
    });

  } catch (error) {
    console.error("Roboflow Inference Error:", error.response?.data || error.message);
    res.status(500).json({
      success: false,
      error: "Analysis Server Error",
    });
  }
});

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => {
  console.log(`Node Express Server actively listening for Roboflow evaluations natively on port ${PORT}`);
});
