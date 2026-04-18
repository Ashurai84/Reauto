import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Camera, UploadCloud, CheckCircle, Car, ChevronRight, Zap, Shield, ArrowRight, Activity, ArrowLeft
} from 'lucide-react';
import { useListing } from '@backend/context/ListingContext';

const UploadPortal = ({ onSuccess }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [aiStage, setAiStage] = useState('uploading');

  const { createListing, updateDamageAssessment, updateValuation, updateListingDecision } = useListing();

  // Step 1 Data
  const [vehicleData, setVehicleData] = useState({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    mileage: '',
    fuelType: 'Petrol',
    transmission: 'Manual'
  });

  // Step 2 Data
  const [images, setImages] = useState({ 'Front View': null, 'Rear View': null, 'Left Side': null, 'Right Side': null, 'Odometer': null });
  const [fraudResult, setFraudCheck] = useState(null);
  
  // Step 4 Data
  const [valuationData, setValuationData] = useState(null);
  const [damageData, setDamageData] = useState(null);
  const [isUsingFallbackData, setIsUsingFallbackData] = useState(false);

  const handleNextStep = () => {
    if (step === 1 && (!vehicleData.make || !vehicleData.model || !vehicleData.mileage)) {
      setError("Please fill in Make, Model and Mileage");
      return;
    }
    setError(null);
    setStep(prev => prev + 1);
  };

  const handleSlotUpload = (e, slotName) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImages(prev => ({ ...prev, [slotName]: file }));
  };

  const removeImage = (slotName) => {
    setImages(prev => ({ ...prev, [slotName]: null }));
  };

  const submitForInspection = async () => {
    const currentFiles = Object.values(images).filter(Boolean);
    if (currentFiles.length < 5) {
      setError("Please upload all 5 required photos of your vehicle.");
      return;
    }
    
    setError(null);
    setLoading(true);
    setStep(3); // Show Processing Spinner

    try {
      setAiStage('uploading_db');
      // Create listing natively in Firebase with actual high-res photos for Admin review
      const listingId = await createListing(vehicleData, currentFiles);
      
      setAiStage('analyzing_damage');
      
      // Dispatch 1 representative image strictly to our local headless API securely
      const formData = new FormData();
      formData.append('image', currentFiles[0]); 
      formData.append('listingId', listingId);
      
      const response = await fetch('http://localhost:5002/api/analyze-car', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
         console.warn("Roboflow Analysis API error, listing still queued successfully.");
      }

      setImages({ 'Front View': null, 'Rear View': null, 'Left Side': null, 'Right Side': null, 'Odometer': null });
      setStep(4);
    } catch (err) {
      setError(`Upload sequence failed: ${err.message}`);
      setStep(2);
    } finally {
      setLoading(false);
    }
  };

  const pageVariants = {
    initial: { opacity: 0, x: 20 },
    in: { opacity: 1, x: 0 },
    out: { opacity: 0, x: -20 }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans selection:bg-[#16A34A]/20 pb-10">
      
      {/* Top Header */}
      <div className="bg-white border-b border-gray-200 px-5 flex items-center justify-between h-16 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          {step > 1 && step < 3 && (
            <button onClick={() => setStep(step - 1)} className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full text-gray-600 hover:bg-gray-200 transition">
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <h1 className="font-extrabold text-lg tracking-tight text-gray-900">Sell Vehicle</h1>
        </div>
        
        {step < 3 && (
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            Step {step} of 2
          </div>
        )}
      </div>

      <div className="max-w-2xl mx-auto w-full px-5 pt-8 md:pt-12 flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          
          {/* STEP 1: VEHICLE DETAILS */}
          {step === 1 && (
            <motion.div 
              key="step1" variants={pageVariants} initial="initial" animate="in" exit="out"
              className="flex-1 flex flex-col"
            >
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-100 shadow-sm">
                  <Car className="w-8 h-8 text-[#16A34A]" />
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">Vehicle Details</h2>
                <p className="text-gray-500 font-medium">Provide basic information about the car so the AI can build a baseline profile.</p>
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 font-semibold text-sm mb-6 flex items-center gap-2">
                   <Shield className="w-4 h-4"/> {error}
                </div>
              )}

              <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-200 shadow-sm flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Make / Brand</label>
                    <input type="text" value={vehicleData.make} onChange={e => setVehicleData({...vehicleData, make: e.target.value})} placeholder="e.g. Maruti, Honda" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20 rounded-xl text-gray-900 font-semibold transition-all outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Model</label>
                    <input type="text" value={vehicleData.model} onChange={e => setVehicleData({...vehicleData, model: e.target.value})} placeholder="e.g. Swift, City" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20 rounded-xl text-gray-900 font-semibold transition-all outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Manufacturing Year</label>
                    <input type="number" value={vehicleData.year} onChange={e => setVehicleData({...vehicleData, year: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20 rounded-xl text-gray-900 font-semibold transition-all outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Mileage (KM)</label>
                    <input type="number" value={vehicleData.mileage} onChange={e => setVehicleData({...vehicleData, mileage: e.target.value})} placeholder="e.g. 45000" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20 rounded-xl text-gray-900 font-semibold transition-all outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Fuel Type</label>
                    <select value={vehicleData.fuelType} onChange={e => setVehicleData({...vehicleData, fuelType: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20 rounded-xl text-gray-900 font-semibold transition-all outline-none appearance-none">
                      <option>Petrol</option><option>Diesel</option><option>EV</option><option>Hybrid</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Transmission</label>
                    <select value={vehicleData.transmission} onChange={e => setVehicleData({...vehicleData, transmission: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-[#16A34A] focus:ring-2 focus:ring-[#16A34A]/20 rounded-xl text-gray-900 font-semibold transition-all outline-none appearance-none">
                      <option>Manual</option><option>Automatic</option>
                    </select>
                  </div>
                </div>
              </div>

              <button onClick={handleNextStep} className="mt-8 w-full py-4 bg-gray-900 hover:bg-black text-white font-extrabold rounded-2xl transition-all shadow-md flex justify-center items-center gap-2 group text-lg">
                Upload Photos <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          )}

          {/* STEP 2: PHOTO UPLOAD */}
          {step === 2 && (
            <motion.div 
              key="step2" variants={pageVariants} initial="initial" animate="in" exit="out"
              className="flex-1 flex flex-col"
            >
              <div className="text-center mb-6 border-b border-gray-200 pb-6">
                <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">Upload Vehicle Photos (5 Required)</h2>
                <p className="text-gray-500 font-medium tracking-wide">Upload all angles for accurate AI valuation.</p>
                <div className="mt-4 inline-flex items-center gap-2 bg-emerald-50 text-[#16A34A] font-extrabold px-4 py-2 rounded-full border border-emerald-100 shadow-sm text-sm">
                  <Camera className="w-4 h-4"/> {Object.values(images).filter(Boolean).length} / 5 Photos Uploaded
                </div>
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 font-semibold text-sm mb-6 flex items-center gap-2">
                   <Shield className="w-4 h-4"/> {error}
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-3 flex-1 px-1">
                 {Object.keys(images).map(slot => (
                    <label key={slot} className={`relative cursor-pointer aspect-square rounded-[1.5rem] flex flex-col items-center justify-center transition-all duration-300 border-2 overflow-hidden hover:scale-[1.02] shadow-sm ${images[slot] ? 'border-[#16A34A] bg-emerald-50/20' : 'border-dashed border-gray-300 hover:border-blue-400 bg-white'}`}>
                       <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSlotUpload(e, slot)} />
                       {images[slot] ? (
                          <>
                            <img src={URL.createObjectURL(images[slot])} className="absolute inset-0 w-full h-full object-cover" />
                            <div className="absolute top-2 right-2 bg-[#16A34A] rounded-full p-1 shadow-md">
                              <CheckCircle className="w-4 h-4 text-white" />
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-wider py-1.5 text-center truncate px-2">{slot}</div>
                            <button onClick={(e) => { e.preventDefault(); removeImage(slot); }} className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold text-sm tracking-widest uppercase">Replace</button>
                          </>
                       ) : (
                          <>
                            <UploadCloud className="w-8 h-8 text-gray-400 mb-2 transition-transform group-hover:scale-110" />
                            <span className="text-[11px] font-black text-gray-700 uppercase tracking-widest text-center px-2">{slot}</span>
                          </>
                       )}
                    </label>
                 ))}
              </div>
              
              <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-5 mb-6 shadow-sm">
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="bg-white p-2.5 rounded-xl border border-emerald-100 shadow-sm shrink-0">
                    <Zap className="w-5 h-5 text-[#16A34A]" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-gray-900 font-extrabold text-[15px] mb-1">AI is reviewing your vehicle</h3>
                    <p className="text-gray-600 text-sm font-medium leading-relaxed mb-3">
                      You'll get an instant estimated value. Final price will be confirmed within 2&ndash;5 hours after expert review.
                    </p>
                    <div className="flex items-center gap-1.5 text-[10px] font-black text-[#16A34A] uppercase tracking-wider">
                      <Shield className="w-3.5 h-3.5" /> Verified by human experts before final payout
                    </div>
                  </div>
                </div>
              </div>

              <button onClick={submitForInspection} disabled={loading || Object.values(images).filter(Boolean).length < 5} className={`w-full py-4 text-white font-extrabold rounded-2xl transition-all shadow-md flex justify-center items-center gap-2 text-lg ${Object.values(images).filter(Boolean).length === 5 ? 'bg-[#16A34A] hover:bg-[#15803d]' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}>
                {loading ? 'Processing...' : 'Submit Vehicle for Inspection'}
              </button>
            </motion.div>
          )}

          {/* STEP 3: ANALYZING PROCESSING */}
          {step === 3 && (
            <motion.div 
              key="step3" variants={pageVariants} initial="initial" animate="in" exit="out"
              className="flex-1 flex flex-col items-center justify-center p-8 bg-white border border-gray-200 rounded-3xl shadow-sm text-center"
            >
              <div className="relative mb-8">
                <div className="w-24 h-24 rounded-full border-4 border-gray-100 flex items-center justify-center">
                  <Activity className="w-10 h-10 text-[#16A34A] animate-pulse" />
                </div>
                <motion.svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
                  <motion.circle cx="50" cy="50" r="48" fill="none" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 4, repeat: Infinity, ease: "linear" }} />
                </motion.svg>
              </div>

              <h2 className="text-2xl font-black text-gray-900 mb-2">Analyzing your car...</h2>
              <p className="text-gray-500 font-bold uppercase tracking-widest text-sm mb-12 h-6">
                Executing structural inspection
              </p>
            </motion.div>
          )}

          {/* STEP 4: FINAL RESULT - SUCCESS SCREEN */}
          {step === 4 && (
            <motion.div 
              key="step4" variants={pageVariants} initial="initial" animate="in" exit="out"
              className="flex-1 flex flex-col text-center justify-center pt-8"
            >
              <div className="bg-white rounded-3xl p-8 border border-emerald-100 shadow-xl overflow-hidden relative group max-w-lg mx-auto w-full">
                <div className="absolute inset-0 bg-gradient-to-br from-[#16A34A]/5 to-transparent pointer-events-none" />
                
                <CheckCircle className="w-20 h-20 text-[#16A34A] mx-auto mb-6" />
                <h2 className="text-3xl font-black text-gray-900 mb-2">Inspection submitted</h2>
                <p className="text-gray-600 font-medium mb-8 text-lg">Your vehicle is under review</p>

                <div className="bg-orange-50 border border-orange-100 p-4 rounded-xl text-orange-800 text-sm font-semibold mb-8 text-left flex items-start gap-3">
                   <Shield className="w-5 h-5 text-orange-400 shrink-0"/>
                   <span>Our expert team is analyzing your vehicle's condition. You will receive the final verified payout offer in your dashboard shortly.</span>
                </div>

                <button onClick={onSuccess} className="w-full py-4 bg-[#16A34A] hover:bg-[#15803d] text-white font-extrabold rounded-2xl transition-all shadow-md active:scale-95 text-xl">
                  Go to Dashboard <ArrowRight className="inline w-5 h-5 ml-1"/>
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};

export default UploadPortal;
