import { GoogleGenerativeAI } from '@google/generative-ai';

const client = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' });
const visionModel = client.getGenerativeModel({ model: 'gemini-1.5-flash' });

/**
 * Analyze vehicle damage from image using Gemini Vision
 * @param {string} imageUrl - URL or base64 of vehicle image
 * @returns {Promise<Object>} Damage assessment with detected issues
 */
export const analyzeVehicleDamage = async (imageUrl) => {
  try {
    const response = await visionModel.generateContent([
      `Analyze this vehicle image for damage. Provide:
1. Overall condition (Good/Moderate/Scrap)
2. Specific damage detected (scratches, dents, paint issues, broken parts, rust, etc.)
3. Severity of each damage (Minor/Moderate/Severe)
4. Estimated repair complexity (Simple/Moderate/Complex)
5. Safety concerns if any

Format as JSON with this structure:
{
  "overallCondition": "",
  "damageItems": [
    {
      "type": "",
      "severity": "",
      "description": "",
      "location": ""
    }
  ],
  "repairComplexity": "",
  "safetyWarnings": [],
  "recommendations": ""
}`,
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: imageUrl.includes('data:') ? imageUrl.split(',')[1] : imageUrl,
        }
      }
    ]);

    const text = response.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return {
      overallCondition: 'Unknown',
      damageItems: [],
      repairComplexity: 'Unable to assess',
      safetyWarnings: [],
      recommendations: text
    };
  } catch (err) {
    console.error('Error analyzing vehicle damage:', err);
    throw err;
  }
};

/**
 * Calculate vehicle valuation based on make, model, year, mileage and damage
 * @param {Object} vehicleData - Vehicle details
 * @param {Object} damageAssessment - Damage assessment
 * @returns {Promise<Object>} Valuation with pricing breakdown
 */
export const calculateValuation = async (vehicleData, damageAssessment) => {
  try {
    const prompt = `
You are an expert automotive valuation specialist. Calculate the fair market value for this vehicle:

Vehicle Details:
- Make: ${vehicleData.make}
- Model: ${vehicleData.model}
- Year: ${vehicleData.year}
- Mileage: ${vehicleData.mileage} km
- Fuel Type: ${vehicleData.fuelType}
- Transmission: ${vehicleData.transmission}
- Location: ${vehicleData.location}

Damage Assessment:
- Overall Condition: ${damageAssessment?.overallCondition || 'Good'}
- Damage Items: ${JSON.stringify(damageAssessment?.damageItems || [])}

Provide valuation in this JSON format:
{
  "baseValue": <number in INR>,
  "damageDeduction": <number in INR>,
  "expectedRepairCost": <number in INR>,
  "postDamageValue": <number in INR>,
  "immediatePayoutOffer": <number in INR (typically 25% of postDamageValue)>,
  "confidence": <0-100>,
  "assumptions": [<string>, ...],
  "marketComparison": ""
}

Use Indian used car market data for 2026. Be realistic based on the condition and damage.`;

    const response = await model.generateContent(prompt);
    const text = response.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    // Fallback calculation
    const baseValue = calculateBaseValue(vehicleData);
    const damageDeductionAmount = damageAssessment?.damageItems?.length * 5000 || 0;
    const postDamageValue = Math.max(baseValue - damageDeductionAmount, 0);
    
    return {
      baseValue,
      damageDeduction: damageDeductionAmount,
      expectedRepairCost: damageDeductionAmount * 1.2,
      postDamageValue,
      immediatePayoutOffer: Math.round(postDamageValue * 0.25),
      confidence: 45,
      assumptions: ['Used simplified calculation', 'Limited damage assessment'],
      marketComparison: 'Market data may vary by region'
    };
  } catch (err) {
    console.error('Error calculating valuation:', err);
    throw err;
  }
};

/**
 * Make routing decision: Refurbish, Review by Human, or Scrap
 * @param {Object} vehicleData - Vehicle details
 * @param {Object} damageAssessment - Damage assessment
 * @param {Object} valuation - Valuation data
 * @returns {Promise<Object>} Decision with reasoning
 */
export const makeRoutingDecision = async (vehicleData, damageAssessment, valuation) => {
  try {
    const repairToDamageRatio = (valuation?.expectedRepairCost || 0) / (valuation?.baseValue || 1);
    
    const prompt = `
You are deciding whether to refurbish, manually review, or scrap a vehicle.

Vehicle: ${vehicleData.year} ${vehicleData.make} ${vehicleData.model}
Base Value: ₹${valuation?.baseValue || 0}
Repair Cost: ₹${valuation?.expectedRepairCost || 0}
Post-Damage Value: ₹${valuation?.postDamageValue || 0}
Repair to Value Ratio: ${(repairToDamageRatio * 100).toFixed(1)}%
Damage Severity: ${damageAssessment?.overallCondition || 'Unknown'}
Safety Warnings: ${damageAssessment?.safetyWarnings?.length || 0}

Decision Matrix:
- AUTO_APPROVE: Repair Cost ≤ 30% of Base Value AND Structurally Sound
- HUMAN_REVIEW: Repair Cost 30-60% of Base Value OR High Uncertainty
- ESCALATE_SCRAP: Repair Cost > 60% OR Severe Safety Issues OR Vehicle Age > 15 Years

Return JSON:
{
  "decision": "AUTO_APPROVE" | "HUMAN_REVIEW" | "ESCALATE_SCRAP",
  "reasoning": "<detailed explanation>",
  "riskLevel": "LOW" | "MEDIUM" | "HIGH",
  "estimatedProfitMargin": <percentage>,
  "recommendedAction": "<specific action>"
}`;

    const response = await model.generateContent(prompt);
    const text = response.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    // Fallback decision
    let decision, reasoning;
    if (repairToDamageRatio <= 0.3 && !damageAssessment?.safetyWarnings?.length) {
      decision = 'AUTO_APPROVE';
      reasoning = 'Low repair cost relative to vehicle value';
    } else if (repairToDamageRatio > 0.6 || damageAssessment?.safetyWarnings?.length) {
      decision = 'ESCALATE_SCRAP';
      reasoning = 'Repair costs or safety concerns too high';
    } else {
      decision = 'HUMAN_REVIEW';
      reasoning = 'Moderate repair costs, requires expert review';
    }
    
    return {
      decision,
      reasoning,
      riskLevel: decision === 'ESCALATE_SCRAP' ? 'HIGH' : 'MEDIUM',
      estimatedProfitMargin: 15,
      recommendedAction: decision
    };
  } catch (err) {
    console.error('Error making routing decision:', err);
    throw err;
  }
};

/**
 * Calculate scrap value based on vehicle weight and metal prices
 * @param {Object} vehicleData - Vehicle details
 * @returns {Promise<Object>} Scrap yield calculation
 */
export const calculateScrapValue = async (vehicleData) => {
  try {
    const prompt = `
Calculate scrap value for this vehicle:
Make: ${vehicleData.make}
Model: ${vehicleData.model}
Year: ${vehicleData.year}

Provide typical curb weight and estimate scrap yield in INR.
Return JSON:
{
  "curbWeight": <kg>,
  "estimatedWaste": 0,
  "scrapMaterialValue": <INR>,
  "rvsf_incentives": {
    "roadTaxRebate": <INR>,
    "manufacturerDiscount": <INR>,
    "registrationWaiver": <INR>
  },
  "totalScrapYield": <INR>,
  "carbonCreditValue": <INR>,
  "notes": ""
}`;

    const response = await model.generateContent(prompt);
    const text = response.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return {
      curbWeight: 1000,
      estimatedWaste: 0,
      scrapMaterialValue: 25000,
      rvsf_incentives: {
        roadTaxRebate: 15000,
        manufacturerDiscount: 5000,
        registrationWaiver: 2000
      },
      totalScrapYield: 47000,
      carbonCreditValue: 5000,
      notes: 'Estimates based on average Indian market rates'
    };
  } catch (err) {
    console.error('Error calculating scrap value:', err);
    throw err;
  }
};

/**
 * Helper function to calculate base vehicle value
 * Uses simplified algorithm for fallback
 */
const calculateBaseValue = (vehicleData) => {
  // Simplified base value calculation
  const yearFactor = (2026 - vehicleData.year) * 0.08; // 8% annual depreciation
  const baseMultiplier = {
    'Maruti': 400000,
    'Hyundai': 500000,
    'Honda': 600000,
    'Toyota': 700000,
    'Mahindra': 550000,
    'Tata': 450000
  };
  
  const make = vehicleData.make || 'Maruti';
  const baseValue = (baseMultiplier[make] || 450000) * (1 - Math.min(yearFactor, 0.8));
  
  // Mileage adjustment
  const mileageAdjustment = (vehicleData.mileage || 100000) / 100000 * 0.1;
  
  return Math.max(Math.round(baseValue * (1 - mileageAdjustment)), 50000);
};
