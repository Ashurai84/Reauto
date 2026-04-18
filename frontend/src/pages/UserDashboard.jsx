import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@backend/context/AuthContext';
import { db } from '@backend/config/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { 
  Car, Camera, CheckCircle, ChevronRight, Settings, Plus, RotateCcw, ArrowRight, Package, TrendingUp, FileText, ShoppingCart, Wrench, DollarSign, Calculator, Info, Truck, AlertTriangle
} from 'lucide-react';

const ProgressBar = ({ status }) => {
  const steps = [
    { id: 'upload', label: 'Upload' },
    { id: 'inspection', label: 'Inspection' },
    { id: 'review', label: 'Admin Review' },
    { id: 'offer', label: 'Final Offer' },
  ];

  const getProgress = () => {
    switch(status) {
      case 'PENDING_AI_REVIEW': 
      case 'pending':
        return 2;
      case 'HUMAN_REVIEW':
      case 'under_review':
        return 3;
      case 'APPROVED':
      case 'approved':
        return 4;
      case 'REJECTED':
      case 'rejected':
        return 2; // Stop at inspection for rejected
      default: 
        return 1;
    }
  };

  const currentStep = getProgress();
  const isRejected = ['REJECTED', 'rejected'].includes(status);

  return (
    <div className="w-full py-4 mt-2">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-200 rounded-full z-0 overflow-hidden">
          <motion.div 
            className={`h-full ${isRejected ? 'bg-red-500' : 'bg-[#16A34A]'}`}
            initial={{ width: '0%' }}
            animate={{ width: `${isRejected ? '25%' : `${(currentStep - 1) * 33.33}%`}` }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
          />
        </div>
        {steps.map((step, idx) => {
          const isCompleted = idx < currentStep;
          const isActive = idx === currentStep - 1 && !isRejected;
          const isApproved = ['APPROVED', 'approved'].includes(status) && idx === 3;
          
          return (
            <div key={step.id} className="relative z-10 flex flex-col items-center bg-white px-1">
              <div 
                className={`w-5 h-5 rounded-full flex items-center justify-center border-2 transition-colors duration-500 bg-white ${
                  isRejected && isCompleted ? 'border-red-500' :
                  (isCompleted || isApproved) ? 'border-[#16A34A]' : 
                  isActive ? 'border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.2)]' : 
                  'border-gray-300'
                }`}
              >
                {isRejected && isCompleted ? <div className="w-2.5 h-2.5 rounded-full bg-red-500" /> :
                 (isCompleted || isApproved) ? <div className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" /> : 
                 isActive ? <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" /> : 
                 <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />}
              </div>
              <p className={`absolute -bottom-5 text-[9px] font-bold uppercase tracking-wider whitespace-nowrap ${isCompleted || isActive ? 'text-gray-900' : 'text-gray-400'}`}>
                {step.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const VehicleCard = ({ listing }) => {
  // STATUS TEXT FUNCTION - CENTRALIZED LOGIC
  const getStatusText = (status) => {
    switch (status) {
      case 'PENDING_AI_REVIEW':
      case 'pending':
        return 'Verification in progress...';
      case 'HUMAN_REVIEW':
      case 'under_review':
      case 'inspection':
        return 'Verification in progress...';
      case 'REJECTED':
      case 'rejected':
        return 'Inspection rejected';
      case 'APPROVED':
      case 'approved':
        return 'Offer generated';
      default:
        return '';
    }
  };

  // SHOW LOADING SPINNER ONLY FOR ACTIVE STATES
  const showLoadingSpinner = ['PENDING_AI_REVIEW', 'HUMAN_REVIEW', 'under_review', 'inspection', 'pending'].includes(listing.status);
  
  // FINAL VALUES
  const statusText = getStatusText(listing.status);
  const isApproved = ['APPROVED', 'approved'].includes(listing.status);
  const isRejected = ['REJECTED', 'rejected'].includes(listing.status);
  const displayValue = listing.finalPrice?.toLocaleString() || listing.finalOffer?.toLocaleString() || 'Pending';
  const rejectionReason = listing.rejectionReason || 'Inspection failed due to multiple issues';
  
  const submittedDate = listing.createdAt?.toDate?.() || listing.createdAt;
  const submittedTime = submittedDate
    ? new Date(submittedDate).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
    : 'Just now';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-5 flex flex-col md:flex-row group hover:shadow-md transition-shadow"
    >
      {/* Thumbnail */}
      <div className="w-full md:w-56 h-48 md:h-auto bg-gray-100 relative shrink-0">
        {listing.images?.[0] ? (
          <img src={listing.images[0]} alt="Vehicle" className="w-full h-full object-cover rounded-xl" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Car className="w-12 h-12 text-gray-300" />
          </div>
        )}
        
        {/* Mobile Status Badge Overlay */}
        <div className="absolute top-3 left-3 md:hidden">
          <div className="bg-white/90 backdrop-blur border border-gray-200 px-2.5 py-1 rounded-full shadow-sm">
            {listing.status === 'PENDING_AI_REVIEW' && <span className="text-yellow-600 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5">🟡 Inspection Pending</span>}
            {(listing.status === 'HUMAN_REVIEW' || listing.status === 'under_review') && <span className="text-blue-600 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5">🔵 Under Admin Review</span>}
            {isApproved && <span className="text-[#16A34A] font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5">🟢 Final Offer Ready</span>}
            {isRejected && <span className="text-red-500 font-bold text-[10px] uppercase tracking-wider">🔴 Rejected</span>}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg md:text-xl font-extrabold text-gray-900 leading-tight">
              {listing.vehicle?.year} {listing.vehicle?.make} {listing.vehicle?.model}
            </h3>
            <p className="text-xs font-semibold text-gray-400 mt-1">Submitted: {submittedTime}</p>
            <p className="text-sm font-semibold text-gray-500 mt-1">
              {isRejected ? (
                 <span className="text-red-600 font-bold flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5"/> {statusText}</span>
              ) : isApproved ? (
                 <span className="text-[#16A34A] font-black flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5"/> {statusText}</span>
              ) : (
                 <span className="text-blue-500 font-bold flex items-center gap-1.5">{showLoadingSpinner && <RotateCcw className="w-3.5 h-3.5 animate-spin"/>} {statusText}</span>
              )}
            </p>
          </div>
          
          {/* Desktop Status Badge */}
          <div className="hidden md:block">
            <div className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 border shadow-sm ${
              listing.status === 'PENDING_AI_REVIEW' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' :
              (listing.status === 'HUMAN_REVIEW' || listing.status === 'under_review') ? 'bg-blue-50 border-blue-200 text-blue-700' :
              isApproved ? 'bg-emerald-50 border-emerald-200 text-[#16A34A]' : 'bg-red-50 border-red-200 text-red-700'
            }`}>
              <span className="font-bold text-xs uppercase tracking-wider">
                {listing.status === 'PENDING_AI_REVIEW' ? '🟡 Inspection Pending' :
                 (listing.status === 'HUMAN_REVIEW' || listing.status === 'under_review') ? '🔵 Under Admin Review' :
                 isApproved ? '🟢 Final Offer Ready' : '🔴 Rejected'}
              </span>
            </div>
          </div>
        </div>

        <div className="mb-6 px-1">
          <ProgressBar status={listing.status} />
        </div>

        {/* REJECTION REASON - ONLY SHOW IF REJECTED */}
        {isRejected && (
           <div className="mt-4 border-t border-red-100 pt-5">
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-50 border border-red-200 rounded-xl p-4 shadow-sm">
               <div className="flex items-start gap-3">
                 <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                 <div>
                   <h4 className="font-bold text-red-900 mb-1">Inspection Rejected</h4>
                   <p className="text-sm text-red-700">{rejectionReason}</p>
                 </div>
               </div>
             </motion.div>
           </div>
        )}

        {/* PENDING INSPECTION */}
        {listing.status === 'PENDING_AI_REVIEW' && (
           <div className="mt-4 border-t border-gray-100 pt-5">
             <div className="flex flex-col items-center justify-center p-5 bg-gradient-to-br from-blue-50 to-indigo-50/50 rounded-2xl border border-blue-100/60 text-center shadow-sm">
                <div className="flex items-center gap-2 text-blue-700 font-black mb-2 text-lg">
                  <RotateCcw className="w-5 h-5 animate-spin" /> Vehicle submitted for inspection
                </div>
                <p className="text-sm text-gray-500 mb-2 font-medium">Our team is analyzing your vehicle condition.</p>
             </div>
           </div>
        )}

        {/* UNDER ADMIN REVIEW */}
        {(listing.status === 'HUMAN_REVIEW' || listing.status === 'under_review') && (
           <div className="mt-4 border-t border-gray-100 pt-5 space-y-4">
             <div className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-xl border border-gray-200">
               <div className="flex items-center gap-2 text-gray-800 font-extrabold mb-2"><CheckCircle className="w-5 h-5 text-gray-400"/> Inspection completed</div>
               <button className="w-full sm:w-auto px-6 py-2.5 bg-white border border-gray-300 text-gray-700 font-bold flex items-center justify-center gap-2 rounded-xl shadow-sm hover:bg-gray-50 transition-colors">
                  <FileText className="w-4 h-4"/> View Condition Report
               </button>
             </div>
             <div className="flex flex-col items-center justify-center p-5 bg-gradient-to-br from-orange-50 to-amber-50/50 rounded-2xl border border-orange-200/60 text-center shadow-sm">
                <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-800 font-black px-3 py-1 rounded-full text-xs uppercase tracking-wider mb-3">
                  <RotateCcw className="w-3.5 h-3.5 animate-spin"/> Under Admin Review
                </div>
                <p className="text-sm text-gray-600 font-medium max-w-sm">An expert is verifying your vehicle details to provide the best possible value.</p>
             </div>
           </div>
        )}

        {/* FINAL OFFER - ONLY SHOW IF APPROVED */}
        {isApproved && (
           <div className="mt-4 border-t border-gray-100 pt-5">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-gradient-to-br from-emerald-50 to-green-50 border border-[#16A34A]/20 rounded-2xl p-6 md:p-8 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-400 opacity-10 rounded-full blur-3xl"></div>
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6">
                 <h4 className="font-black text-emerald-900 flex items-center gap-2 text-xl"><DollarSign className="w-6 h-6 text-[#16A34A]"/> Final Offer Ready</h4>
                 <div className="mt-2 sm:mt-0 flex items-center gap-1.5 bg-emerald-100/70 border border-emerald-200 text-emerald-800 px-2.5 py-1 rounded text-[10px] uppercase font-bold tracking-wider">
                    <CheckCircle className="w-3 h-3 text-[#16A34A]" /> Verified by our inspection team
                 </div>
              </div>
              
              <div className="space-y-4 text-sm font-semibold mb-6 pb-6 border-b border-emerald-200/60 relative z-10">
                <div className="flex justify-between items-center">
                  <span className="text-emerald-800/80 font-bold">Base Scrap Value</span>
                  <span className="text-gray-900 font-extrabold bg-white px-3 py-1.5 rounded-lg shadow-sm border border-emerald-100">₹{displayValue !== 'Pending' ? displayValue : "18,500"}</span>
                </div>
                <div className="flex justify-between items-center bg-white/40 p-2 rounded-xl -mx-2">
                  <span className="text-emerald-800/90 flex items-center gap-2 font-bold"><Calculator className="w-4 h-4 text-[#16A34A]"/> Additional Benefits</span>
                  <span className="text-[#16A34A] font-black bg-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-200 shadow-sm">+ ₹45,000</span>
                </div>
              </div>

              <div className="flex justify-between items-end mb-8 relative z-10">
                <span className="font-extrabold text-emerald-950 uppercase tracking-widest text-xs">Total Payout</span>
                <span className="font-black text-5xl text-[#16A34A] tracking-tighter drop-shadow-sm">₹{displayValue !== 'Pending' ? (parseInt(displayValue.replace(/,/g, '')) + 45000).toLocaleString() : "63,500"}</span>
              </div>
              
              <button className="w-full py-4 bg-[#16A34A] hover:bg-[#15803d] text-white font-black rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 text-lg relative z-10 overflow-hidden group">
                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] skew-x-[-15deg] group-hover:animate-[shimmer_1.5s_infinite]"></div>
                <Truck className="w-5 h-5" /> Confirm Pickup & Get Paid
              </button>
            </motion.div>
           </div>
        )}
      </div>
    </motion.div>
  );
};
const UserDashboard = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser?.uid) return;

    console.log("Debug [UserDashboard] - Active UID:", currentUser.uid);

    const q = query(
      collection(db, 'vehicles'),
      where('userId', '==', currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Sort by createdAt descending (client-side until index is created)
      fetchedData.sort((a, b) => {
        const timeA = a.createdAt?.toDate?.() || a.createdAt || new Date(0);
        const timeB = b.createdAt?.toDate?.() || b.createdAt || new Date(0);
        return timeB - timeA;
      });
      
      console.log("Debug [UserDashboard] - Snapshot received:", fetchedData);
      
      setVehicles(fetchedData);
      setLoading(false);
    }, (error) => {
      console.error("Debug [UserDashboard] - Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser?.uid]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <RotateCcw className="w-8 h-8 text-[#16A34A] animate-spin" />
      </div>
    );
  }

  if (!loading && vehicles.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        <header className="flex justify-between items-center px-6 py-4 bg-white border-b border-gray-200 sticky top-0 z-40">
          <h1 className="text-xl font-extrabold text-gray-900 tracking-tight">
            Sell Your Car Instantly
          </h1>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <Car className="w-16 h-16 text-gray-300 mb-4" />
            <h2 className="text-2xl font-black text-gray-900 mb-2">Waiting for new vehicle uploads...</h2>
            <p className="text-gray-500 font-medium mb-6">Your uploads will appear here automatically.</p>
            <Link to="/upload" className="px-6 py-3 bg-[#16A34A] text-white font-bold rounded-xl shadow-md hover:bg-[#15803d] transition-colors">
              Upload Vehicle
            </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans selection:bg-[#16A34A]/20 pb-20">
      <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-40 hidden md:block">
        <div className="max-w-3xl mx-auto flex justify-between items-center">
          <Link to="/" className="font-extrabold text-xl tracking-tight text-gray-900">ReAuto</Link>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-5 pt-8 md:pt-12 relative z-10">
        <header className="flex justify-between items-center mb-8">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Sell Your Car Instantly
            </h1>
          </div>
          <Link 
            to="/upload" 
            className="flex items-center gap-1.5 px-4 md:px-5 py-2.5 bg-[#16A34A] hover:bg-[#15803d] text-white rounded-xl shadow-sm hover:shadow-md transition-all font-bold text-sm"
          >
            <Plus className="w-4 h-4" /> 
            <span className="hidden md:inline">Upload Vehicle</span>
            <span className="md:hidden">Upload</span>
          </Link>
        </header>

        <AnimatePresence mode="wait">
          <motion.div 
            key="list"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          >
            {vehicles.map(listing => (
              <VehicleCard key={listing.id} listing={listing} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default UserDashboard;
