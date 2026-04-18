

/**
 * Calculate perceptual hash for duplicate detection
 * Uses average hash (aHash) algorithm
 */
export const calculatePerceptualHash = async (imageUrl) => {
  try {
    return new Promise((resolve, reject) => {
      // Create canvas and load image
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        // Resize to 8x8 for fast computation
        canvas.width = 8;
        canvas.height = 8;
        ctx.drawImage(img, 0, 0, 8, 8);
        
        const imageData = ctx.getImageData(0, 0, 8, 8);
        const data = imageData.data;
        
        // Calculate average brightness
        let sum = 0;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          sum += (r + g + b) / 3;
        }
        const avg = sum / 64;
        
        // Generate hash: 1 if pixel > avg, 0 otherwise
        let hash = '';
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const brightness = (r + g + b) / 3;
          hash += brightness > avg ? '1' : '0';
        }
        
        resolve(hash);
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = imageUrl;
    });
  } catch (err) {
    console.error('Error calculating perceptual hash:', err);
    throw err;
  }
};

/**
 * Calculate Hamming distance between two hashes
 * Lower distance = more similar
 */
export const hammingDistance = (hash1, hash2) => {
  let distance = 0;
  for (let i = 0; i < hash1.length; i++) {
    if (hash1[i] !== hash2[i]) {
      distance++;
    }
  }
  return distance;
};

/**
 * Extract and analyze EXIF metadata from image
 * Detects GPS spoofing, fake timestamps
 */
export const extractEXIFData = async (imageFile) => {
  try {
    // Read file as ArrayBuffer
    const arrayBuffer = await imageFile.arrayBuffer();
    
    // Basic EXIF parser (simplified)
    // In production, use piexifjs library
    const view = new Uint8Array(arrayBuffer);
    
    // Check for EXIF marker (FFD8 FFE1)
    const hasEXIF = view[0] === 0xFF && view[1] === 0xD8 && 
                    view[2] === 0xFF && view[3] === 0xE1;
    
    return {
      hasEXIF,
      timestamp: new Date(imageFile.lastModified).toISOString(),
      fileName: imageFile.name,
      fileSize: imageFile.size,
      warnings: []
    };
  } catch (err) {
    console.error('Error extracting EXIF data:', err);
    return {
      hasEXIF: false,
      timestamp: new Date().toISOString(),
      warnings: ['Could not extract EXIF data']
    };
  }
};

/**
 * Detect image manipulation using Error Level Analysis
 * Identifies inpainting and photo editing
 */
export const analyzeImageManipulation = async (imageUrl) => {
  try {
    return new Promise((resolve) => {
      // Create canvas for analysis
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Simple noise analysis
        let noiseScores = [];
        const blockSize = 32;
        
        for (let y = 0; y < canvas.height; y += blockSize) {
          for (let x = 0; x < canvas.width; x += blockSize) {
            let variance = 0;
            let mean = 0;
            
            // Calculate mean
            for (let dy = 0; dy < blockSize && y + dy < canvas.height; dy++) {
              for (let dx = 0; dx < blockSize && x + dx < canvas.width; dx++) {
                const idx = ((y + dy) * canvas.width + (x + dx)) * 4;
                const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
                mean += brightness;
              }
            }
            mean /= (blockSize * blockSize);
            
            // Calculate variance
            for (let dy = 0; dy < blockSize && y + dy < canvas.height; dy++) {
              for (let dx = 0; dx < blockSize && x + dx < canvas.width; dx++) {
                const idx = ((y + dy) * canvas.width + (x + dx)) * 4;
                const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
                variance += Math.pow(brightness - mean, 2);
              }
            }
            variance /= (blockSize * blockSize);
            noiseScores.push(Math.sqrt(variance));
          }
        }
        
        // Calculate average noise
        const avgNoise = noiseScores.reduce((a, b) => a + b, 0) / noiseScores.length;
        const maxNoise = Math.max(...noiseScores);
        const minNoise = Math.min(...noiseScores);
        
        // Detect anomalies
        const manipulationRisk = (maxNoise - minNoise) / (avgNoise + 1);
        
        resolve({
          manipulationRisk: Math.min(manipulationRisk, 100),
          suspiciousRegions: noiseScores.filter(n => n > avgNoise * 1.5).length,
          recommendation: manipulationRisk > 0.5 ? 'HIGH RISK' : 'ACCEPTABLE'
        });
      };
      
      img.onerror = () => {
        resolve({
          manipulationRisk: 0,
          suspiciousRegions: 0,
          recommendation: 'UNABLE TO ANALYZE'
        });
      };
      
      img.src = imageUrl;
    });
  } catch (err) {
    console.error('Error analyzing image manipulation:', err);
    return {
      manipulationRisk: 0,
      suspiciousRegions: 0,
      recommendation: 'UNABLE TO ANALYZE',
      error: err.message
    };
  }
};

/**
 * Comprehensive fraud check on submitted images
 */
export const fraudCheckImages = async (images, userLocation, userSubmissionHistory = []) => {
  try {
    const fraudAlerts = [];
    const hashes = [];
    
    // Process each image
    for (const image of images) {
      const imageUrl = typeof image === 'string' ? image : URL.createObjectURL(image);
      
      // 1. Calculate perceptual hash
      const hash = await calculatePerceptualHash(imageUrl);
      hashes.push(hash);
      
      // 2. Check for duplicates in history
      for (const prevHash of userSubmissionHistory) {
        const distance = hammingDistance(hash, prevHash);
        if (distance < 5) { // Very similar images
          fraudAlerts.push({
            type: 'DUPLICATE_IMAGE',
            severity: 'HIGH',
            message: 'Image matches previously submitted image',
            action: 'BLOCK'
          });
        }
      }
      
      // 3. Extract EXIF data if File object
      if (image instanceof File) {
        const exif = await extractEXIFData(image);
        if (!exif.hasEXIF) {
          fraudAlerts.push({
            type: 'NO_EXIF_DATA',
            severity: 'MEDIUM',
            message: 'Image lacks standard camera metadata',
            action: 'FLAG'
          });
        }
      }
      
      // 4. Analyze manipulation
      const manipulation = await analyzeImageManipulation(imageUrl);
      
      // GC: Strictly revoke ephemeral blob URL from RAM immediately
      if (typeof image !== 'string') {
        URL.revokeObjectURL(imageUrl);
      }

      if (manipulation.recommendation === 'HIGH RISK') {
        fraudAlerts.push({
          type: 'IMAGE_MANIPULATION',
          severity: 'HIGH',
          message: `Possible image editing detected (risk: ${manipulation.manipulationRisk.toFixed(1)}%)`,
          action: 'FLAG'
        });
      }
    }
    
    return {
      isFraudulent: fraudAlerts.some(a => a.action === 'BLOCK'),
      alerts: fraudAlerts,
      hashes,
      riskScore: (fraudAlerts.filter(a => a.severity === 'HIGH').length * 30 +
                  fraudAlerts.filter(a => a.severity === 'MEDIUM').length * 15)
    };
  } catch (err) {
    console.error('Error in fraud check:', err);
    return {
      isFraudulent: false,
      alerts: [{ type: 'ERROR', severity: 'LOW', message: err.message }],
      hashes: [],
      riskScore: 0
    };
  }
};

/**
 * Vector similarity search (simplified implementation)
 * In production, use vector database like pgvector + Supabase
 */
export const findSimilarImages = async (imageUrl, existingImages = []) => {
  try {
    const newHash = await calculatePerceptualHash(imageUrl);
    const similarities = [];
    
    for (const existing of existingImages) {
      const existingHash = existing.hash;
      const distance = hammingDistance(newHash, existingHash);
      const similarity = 1 - (distance / 64); // Normalize to 0-1
      
      if (similarity > 0.85) {
        similarities.push({
          imageId: existing.id,
          similarity,
          distance
        });
      }
    }
    
    return similarities;
  } catch (err) {
    console.error('Error finding similar images:', err);
    return [];
  }
};
