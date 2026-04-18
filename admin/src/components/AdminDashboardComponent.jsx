import React, { useState, useEffect } from 'react';
import { useAuth } from '@backend/context/AuthContext';
import { db } from '@backend/config/firebase';
import { 
  collection, query, where, onSnapshot, doc, updateDoc, serverTimestamp 
} from 'firebase/firestore';
import { 
  LogOut, ShieldAlert, Image as ImageIcon, AlertTriangle, 
  CheckCircle, XCircle, Activity, Clock, Home, Package, Zap, TrendingUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PartListingModal from './PartListingModal';

// Severity color mapping
const SEVERITY_COLORS = {
  low: { bg: 'bg-green-500/20', border: 'border-green-500/50', text: 'text-green-300', label: 'Low' },
  medium: { bg: 'bg-yellow-500/20', border: 'border-yellow-500/50', text: 'text-yellow-300', label: 'Medium' },
  high: { bg: 'bg-red-500/20', border: 'border-red-500/50', text: 'text-red-300', label: 'High' }
};

const AdminDashboardComponent = () => {
  // ============================================
  // STATE
  // ============================================
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [finalPrice, setFinalPrice] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showPartListingModal, setShowPartListingModal] = useState(false);
  
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  // ============================================
  // REAL-TIME FIREBASE LISTENER
  // ============================================
  useEffect(() => {
    console.log('🔄 [AdminDashboard] Setting up real-time listener...');
    
    const vehiclesQuery = query(
      collection(db, 'vehicles'),
      where('status', 'in', ['pending', 'pending_ai_review', 'under_review'])
    );

    const unsubscribe = onSnapshot(
      vehiclesQuery,
      (snapshot) => {
        console.log('✅ [AdminDashboard] Real-time update - Vehicles count:', snapshot.size);
        
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        // Sort by createdAt DESC (newest first)
        data.sort((a, b) => {
          const timeA = a.createdAt?.toDate?.() || new Date(0);
          const timeB = b.createdAt?.toDate?.() || new Date(0);
          return timeB - timeA;
        });
        
        console.log('📊 [AdminDashboard] Vehicles:', data);
        setVehicles(data);
        setLoading(false);

        // Deselect if selected vehicle is no longer pending
        if (selectedVehicle && !data.find(v => v.id === selectedVehicle.id)) {
          console.log('⚠️ [AdminDashboard] Selected vehicle no longer pending');
          setSelectedVehicle(null);
        }
      },
      (error) => {
        console.error('❌ [AdminDashboard] Listener error:', error);
        setLoading(false);
      }
    );

    return () => {
      console.log('🔌 [AdminDashboard] Cleaning up listener');
      unsubscribe();
    };
  }, [selectedVehicle]);

  // ============================================
  // APPROVE HANDLER
  // ============================================
  const handleApprove = async () => {
    if (!selectedVehicle || !finalPrice) {
      alert('Please enter a final price');
      return;
    }

    setActionLoading(true);
    try {
      console.log('✅ [AdminDashboard] Approving vehicle:', selectedVehicle.id);
      
      await updateDoc(doc(db, 'vehicles', selectedVehicle.id), {
        status: 'approved',
        adminReview: {
          finalPrice: Number(finalPrice),
          decision: 'approved',
          approvedAt: serverTimestamp(),
          approvedBy: user?.uid
        }
      });

      console.log('✅ [AdminDashboard] Vehicle approved successfully');
      setSuccessMessage('✅ Vehicle approved & offer sent!');
      
      setTimeout(() => {
        setSelectedVehicle(null);
        setFinalPrice('');
        setSuccessMessage('');
      }, 2000);
    } catch (error) {
      console.error('❌ [AdminDashboard] Error approving:', error);
      alert('Error: ' + error.message);
    } finally {
      setActionLoading(false);
    }
  };

  // ============================================
  // REJECT HANDLER
  // ============================================
  const handleReject = async () => {
    if (!selectedVehicle) return;

    setActionLoading(true);
    try {
      console.log('❌ [AdminDashboard] Rejecting vehicle:', selectedVehicle.id);
      
      await updateDoc(doc(db, 'vehicles', selectedVehicle.id), {
        status: 'rejected',
        adminReview: {
          decision: 'rejected',
          rejectionReason: rejectionReason || 'No reason provided',
          rejectedAt: serverTimestamp(),
          rejectedBy: user?.uid
        }
      });

      console.log('✅ [AdminDashboard] Vehicle rejected successfully');
      setSuccessMessage('✅ Vehicle rejected');
      
      setTimeout(() => {
        setSelectedVehicle(null);
        setShowRejectModal(false);
        setRejectionReason('');
        setSuccessMessage('');
      }, 1500);
    } catch (error) {
      console.error('❌ [AdminDashboard] Error rejecting:', error);
      alert('Error: ' + error.message);
    } finally {
      setActionLoading(false);
    }
  };

  // ============================================
  // LOGOUT
  // ============================================
  const handleLogout = async () => {
    console.log('🚪 [AdminDashboard] Logging out');
    await logout();
    navigate('/login');
  };

  // ============================================
  // LOADING STATE
  // ============================================
  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center" style={{ background: '#0B1220' }}>
        <div className="text-center">
          <Activity className="w-12 h-12 text-indigo-400 animate-spin mx-auto mb-4" />
          <p className="text-slate-300 font-semibold">Loading Admin Dashboard...</p>
        </div>
      </div>
    );
  }

  // ============================================
  // RENDER
  // ============================================
  return (
    <div className="h-screen w-screen flex flex-col text-slate-100 overflow-hidden" style={{ background: '#0B1220' }}>
      
      {/* HEADER */}
      <header className="h-16 border-b flex items-center justify-between px-6 z-50" style={{ background: '#111827', borderColor: '#1F2937' }}>
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="ReAuto" className="w-8 h-8" />
          <div>
            <h1 className="text-lg font-black bg-gradient-to-r from-green-400 to-green-500 bg-clip-text text-transparent">ReAuto Admin Command Center</h1>
            <p className="text-xs text-green-300 font-medium">Real-Time Vehicle Inspection Control</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-xs font-semibold text-slate-400">Admin</p>
            <p className="text-sm font-black text-white">{user?.email || 'Admin'}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="p-3 rounded-lg transition-all text-slate-400 hover:text-red-400 hover:bg-red-500/10"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* STATS BAR */}
      <div className="h-16 border-b px-6 flex items-center gap-8" style={{ background: '#111827', borderColor: '#1F2937' }}>
        <div className="flex items-center gap-3">
          <Zap className="w-5 h-5 text-indigo-400" />
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Pending Review</p>
            <p className="text-2xl font-black text-white">{vehicles.length}</p>
          </div>
        </div>

        <div className="w-px h-12" style={{ background: '#1F2937' }}></div>

        <div className="flex items-center gap-3">
          <TrendingUp className="w-5 h-5 text-indigo-400" />
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Avg Estimated Value</p>
            <p className="text-2xl font-black text-indigo-400">
              ₹{vehicles.length > 0 
                ? (vehicles.reduce((sum, v) => sum + (v.aiPredictions?.estimatedCost || 0), 0) / vehicles.length / 100000).toFixed(1)
                : '0'
              }L
            </p>
          </div>
        </div>

        <div className="flex-1"></div>

        <div className="text-right">
          <p className="text-xs text-slate-500">Status</p>
          <p className="text-sm font-semibold text-green-400">🔴 LIVE</p>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex gap-4 p-4 overflow-hidden">
        
        {/* LEFT PANEL: QUEUE */}
        <div className="w-96 flex flex-col rounded-2xl overflow-hidden shadow-2xl border" style={{ background: '#111827', borderColor: '#1F2937' }}>
          
          {/* Header */}
          <div className="p-5 border-b flex items-center justify-between" style={{ background: '#1F2937', borderColor: '#2D3748' }}>
            <div className="flex items-center gap-3">
              <Package className="w-5 h-5 text-indigo-400" />
              <div>
                <h2 className="text-sm font-black text-white uppercase tracking-wider">Pending Inspections</h2>
                <p className="text-xs text-slate-400 font-medium">Awaiting admin review</p>
              </div>
            </div>
            <div className="px-3 py-1.5 rounded-full" style={{ background: '#6366F1' }}>
              <span className="text-lg font-black text-white">{vehicles.length}</span>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto space-y-2 p-3">
            {vehicles.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <Home className="w-12 h-12 text-slate-700 mb-3" />
                <p className="text-slate-400 font-semibold">Waiting for new vehicle uploads...</p>
                <p className="text-xs text-slate-500 mt-1">New vehicles will appear here</p>
              </div>
            ) : (
              vehicles.map((vehicle) => {
                const severity = vehicle.aiPredictions?.severity || 'low';
                const severityColor = SEVERITY_COLORS[severity];
                const submittedDate = vehicle.createdAt?.toDate?.() || vehicle.createdAt;
                const submittedTime = submittedDate
                  ? new Date(submittedDate).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
                  : 'Just now';
                const hasEstimatedCost = typeof vehicle.aiPredictions?.estimatedCost === 'number';
                const damagesText = Array.isArray(vehicle.aiPredictions?.damages) && vehicle.aiPredictions.damages.length > 0
                  ? vehicle.aiPredictions.damages.map((damage) => damage.type || 'Unknown').join(', ')
                  : null;
                
                return (
                  <div
                    key={vehicle.id}
                    onClick={() => {
                      setSelectedVehicle(vehicle);
                      setFinalPrice(vehicle.aiPredictions?.estimatedCost?.toString() || '');
                    }}
                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all group ${
                      selectedVehicle?.id === vehicle.id
                        ? 'border-indigo-500 shadow-lg'
                        : 'border-slate-700 hover:border-indigo-500/50'
                    }`}
                    style={{
                      background: selectedVehicle?.id === vehicle.id ? 'rgba(99, 102, 241, 0.1)' : 'rgba(30, 41, 59, 0.5)'
                    }}
                  >
                    {/* Image */}
                    <div className="relative mb-3 rounded-lg overflow-hidden h-24 flex items-center justify-center border" style={{ background: '#0F1419', borderColor: '#1F2937' }}>
                      {vehicle.images?.length > 0 ? (
                        <img 
                          src={vehicle.images[0]} 
                          alt="Vehicle" 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      ) : (
                        <ImageIcon className="w-8 h-8 text-slate-700" />
                      )}
                    </div>

                    {/* Info */}
                    <h3 className="font-bold text-sm text-white truncate">
                      {vehicle.vehicle?.make || 'Unknown'} {vehicle.vehicle?.model || 'Vehicle'}
                    </h3>
                    
                    <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Submitted: {submittedTime}
                    </p>

                    {/* Badges */}
                    <div className="flex gap-2 mt-2">
                      <span className="px-2 py-1 rounded text-[10px] font-bold uppercase" style={{ background: 'rgba(99, 102, 241, 0.3)', color: '#A5B4FC' }}>
                        Pending
                      </span>
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${severityColor.text}`} style={{ background: severityColor.bg }}>
                        {severityColor.label} Damage
                      </span>
                    </div>

                    {/* AI Realism Data */}
                    <p className="text-xs text-indigo-300 mt-2 font-semibold">
                      {hasEstimatedCost
                        ? `Estimated Cost: ₹${vehicle.aiPredictions.estimatedCost.toLocaleString('en-IN')}`
                        : 'Processing...'}
                    </p>
                    <p className="text-xs text-slate-300 mt-1 font-medium truncate">
                      {damagesText ? `Damages: ${damagesText}` : 'Processing...'}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANEL: DETAIL VIEW */}
        <div className="flex-1 flex flex-col rounded-2xl overflow-hidden shadow-2xl border" style={{ background: '#111827', borderColor: '#1F2937' }}>
          
          {selectedVehicle ? (
            <>
              {/* Success Message */}
              {successMessage && (
                <div className="bg-green-500/20 border-b text-green-300 px-6 py-3 font-semibold flex items-center gap-2" style={{ borderColor: '#16A34A' }}>
                  <CheckCircle className="w-5 h-5" />
                  {successMessage}
                </div>
              )}

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                <div className="p-8 space-y-6">
                  
                  {/* Title */}
                  <div>
                    <h2 className="text-3xl font-black text-white">
                      {selectedVehicle.vehicle?.make} {selectedVehicle.vehicle?.model}
                    </h2>
                    <p className="text-sm text-slate-400 mt-2">ID: {selectedVehicle.id}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Submitted: {new Date(selectedVehicle.createdAt?.toDate?.() || Date.now()).toLocaleString('en-IN')}
                    </p>
                  </div>

                  {/* Main Image */}
                  <div className="relative rounded-lg overflow-hidden h-56 flex items-center justify-center border" style={{ background: '#0F1419', borderColor: '#1F2937' }}>
                    {selectedVehicle.images?.length > 0 ? (
                      <img 
                        src={selectedVehicle.images[0]} 
                        alt="Vehicle" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-16 h-16 text-slate-700" />
                    )}
                  </div>

                  {/* AI ANALYSIS */}
                  {selectedVehicle.aiPredictions ? (
                    <div className="rounded-lg p-6 border" style={{ background: 'rgba(59, 130, 246, 0.1)', borderColor: '#1F2937' }}>
                      <div className="flex items-center gap-3 mb-4">
                        <AlertTriangle className="w-6 h-6 text-blue-400" />
                        <h3 className="font-black text-white text-lg">AI Damage Analysis</h3>
                      </div>

                      {/* Severity */}
                      <div className="mb-4">
                        <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Severity Level</p>
                        <div className={`px-4 py-2 rounded-lg border text-center font-bold ${SEVERITY_COLORS[selectedVehicle.aiPredictions.severity].text}`} 
                             style={{ background: SEVERITY_COLORS[selectedVehicle.aiPredictions.severity].bg, borderColor: SEVERITY_COLORS[selectedVehicle.aiPredictions.severity].border }}>
                          {SEVERITY_COLORS[selectedVehicle.aiPredictions.severity].label}
                        </div>
                      </div>

                      {/* Estimated Cost */}
                      <div className="mb-4">
                        <p className="text-xs font-semibold text-slate-400 uppercase mb-2">AI Estimated Cost</p>
                        <p className="text-3xl font-black text-indigo-400">
                          ₹{selectedVehicle.aiPredictions.estimatedCost?.toLocaleString('en-IN') || 'N/A'}
                        </p>
                      </div>

                      {/* Damages */}
                      {selectedVehicle.aiPredictions.damages && selectedVehicle.aiPredictions.damages.length > 0 ? (
                        <div>
                          <p className="text-xs font-semibold text-slate-400 uppercase mb-3">Detected Damages</p>
                          <div className="space-y-2">
                            {selectedVehicle.aiPredictions.damages.map((damage, idx) => (
                              <div key={idx} className="p-3 rounded-lg" style={{ background: '#0F1419', borderLeft: '3px solid #F59E0B' }}>
                                <p className="font-semibold text-white text-sm">{damage.type || 'Unknown Damage'}</p>
                                <p className="text-xs text-slate-400 mt-1">
                                  Confidence: {((damage.confidence || 0) * 100).toFixed(0)}%
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-400">No significant damages detected</p>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-lg p-6 border text-center" style={{ background: '#0F1419', borderColor: '#1F2937' }}>
                      <p className="text-slate-400 font-medium">AI Analysis not yet available</p>
                    </div>
                  )}

                  {/* Admin Decision */}
                  <div className="space-y-3">
                    <label className="text-xs font-semibold text-slate-400 uppercase block">Your Offer Price (₹)</label>
                    <input
                      type="number"
                      value={finalPrice}
                      onChange={(e) => setFinalPrice(e.target.value)}
                      placeholder="Enter final price"
                      className="w-full px-4 py-3 rounded-lg font-bold text-indigo-400 focus:outline-none focus:ring-2"
                      style={{ background: '#0F1419', borderColor: '#1F2937', border: '1px solid #1F2937' }}
                      onFocus={(e) => e.target.style.borderColor = '#6366F1'}
                      onBlur={(e) => e.target.style.borderColor = '#1F2937'}
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="border-t p-4 flex gap-3" style={{ borderColor: '#1F2937', background: '#0F1419' }}>
                <button
                  onClick={handleApprove}
                  disabled={actionLoading || !finalPrice}
                  className="flex-1 py-3 rounded-lg transition-all font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                  style={{ background: '#22C55E', color: '#FFFFFF' }}
                >
                  <CheckCircle className="w-5 h-5" />
                  {actionLoading ? 'Processing...' : 'Approve & Send Offer'}
                </button>
                <button
                  onClick={() => setShowRejectModal(true)}
                  disabled={actionLoading}
                  className="flex-1 py-3 rounded-lg transition-all font-bold flex items-center justify-center gap-2 border"
                  style={{ background: 'transparent', borderColor: '#EF4444', color: '#FCA5A5' }}
                >
                  <XCircle className="w-5 h-5" />
                  Reject
                </button>
                <button
                  onClick={() => setShowPartListingModal(true)}
                  disabled={actionLoading}
                  className="flex-1 py-3 rounded-lg transition-all font-bold flex items-center justify-center gap-2 border"
                  style={{ background: 'rgba(245, 158, 11, 0.1)', borderColor: '#F59E0B', color: '#FCD34D' }}
                >
                  <Package className="w-5 h-5" />
                  Mark as Scrap
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <ShieldAlert className="w-16 h-16 text-slate-700 mb-4" />
              <h3 className="text-2xl font-black text-slate-300 mb-2">Select a Vehicle</h3>
              <p className="text-slate-500">Choose a vehicle from the queue to view details & analysis</p>
            </div>
          )}
        </div>
      </div>

      {/* REJECT MODAL */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl w-full max-w-md border" style={{ background: '#111827', borderColor: '#1F2937' }}>
            <div className="p-6 border-b" style={{ borderColor: '#1F2937' }}>
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <XCircle className="w-6 h-6 text-red-400" />
                Reject Vehicle
              </h3>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-300">Provide a reason for rejection:</p>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g., Excessive damage, Missing parts, etc."
                className="w-full px-4 py-3 rounded-lg text-slate-300 focus:outline-none focus:ring-2 resize-none h-24"
                style={{ background: '#0F1419', borderColor: '#1F2937', border: '1px solid #1F2937' }}
              />
            </div>

            <div className="p-4 border-t flex gap-3" style={{ borderColor: '#1F2937' }}>
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectionReason('');
                }}
                disabled={actionLoading}
                className="flex-1 py-3 rounded-lg font-bold transition-all"
                style={{ background: '#1F2937', color: '#9CA3AF' }}
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={actionLoading}
                className="flex-1 py-3 rounded-lg font-bold transition-all"
                style={{ background: '#EF4444', color: '#FFFFFF' }}
              >
                {actionLoading ? 'Rejecting...' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PARTS LISTING MODAL */}
      {showPartListingModal && selectedVehicle && (
        <PartListingModal 
          vehicle={selectedVehicle}
          onClose={() => setShowPartListingModal(false)}
          onSuccess={() => {
            setSelectedVehicle(null);
            setFinalPrice('');
          }}
        />
      )}
    </div>
  );
};

export default AdminDashboardComponent;
