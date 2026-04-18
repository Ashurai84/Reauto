import React, { useState } from 'react';
import { useAuth } from '@backend/context/AuthContext';
import { db, storage } from '@backend/config/firebase';
import { 
  collection, addDoc, serverTimestamp, doc, updateDoc 
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { 
  X, Plus, Trash2, Image as ImageIcon, Upload, AlertCircle, CheckCircle,
  Zap, Package, DollarSign, Info
} from 'lucide-react';

// Auto-suggested parts for vehicles
const AUTO_SUGGESTED_PARTS = [
  { id: 'engine', name: 'Engine', category: 'Powertrain' },
  { id: 'transmission', name: 'Transmission', category: 'Powertrain' },
  { id: 'tyres', name: 'Tyres (Set of 4)', category: 'Wheels' },
  { id: 'battery', name: 'Battery', category: 'Electrical' },
  { id: 'alternator', name: 'Alternator', category: 'Electrical' },
  { id: 'starter', name: 'Starter Motor', category: 'Electrical' },
  { id: 'doors', name: 'Doors (Pair)', category: 'Body' },
  { id: 'bonnet', name: 'Bonnet/Hood', category: 'Body' },
  { id: 'bumpers', name: 'Bumpers (Front & Rear)', category: 'Body' },
  { id: 'mirrors', name: 'Side Mirrors', category: 'Accessories' },
  { id: 'lights', name: 'Headlights & Taillights', category: 'Lighting' },
  { id: 'radiator', name: 'Radiator', category: 'Cooling' },
  { id: 'ac_compressor', name: 'AC Compressor', category: 'Climate' },
  { id: 'seats', name: 'Seats (Set)', category: 'Interior' },
  { id: 'dashboard', name: 'Dashboard Panel', category: 'Interior' },
];

const PartListingModal = ({ vehicle, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [selectedParts, setSelectedParts] = useState([]);
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Add a new part
  const addPart = (suggestedPart) => {
    if (selectedParts.find(p => p.id === suggestedPart.id)) {
      return; // Already selected
    }
    
    const newPart = {
      ...suggestedPart,
      price: '',
      condition: 'Good',
      images: [],
      uploadingImage: false
    };
    
    setSelectedParts([...selectedParts, newPart]);
  };

  // Remove a selected part
  const removePart = (partId) => {
    setSelectedParts(selectedParts.filter(p => p.id !== partId));
  };

  // Update part price
  const updatePartPrice = (partId, price) => {
    setSelectedParts(selectedParts.map(p => 
      p.id === partId ? { ...p, price: Number(price) || 0 } : p
    ));
  };

  // Update part condition
  const updatePartCondition = (partId, condition) => {
    setSelectedParts(selectedParts.map(p => 
      p.id === partId ? { ...p, condition } : p
    ));
  };

  // Handle image upload for a part
  const handleImageUpload = async (partId, file) => {
    if (!file) return;

    try {
      setSelectedParts(selectedParts.map(p => 
        p.id === partId ? { ...p, uploadingImage: true } : p
      ));

      const fileName = `${Date.now()}_${file.name}`;
      const storageRef = ref(storage, `parts/${vehicle.id}/${partId}/${fileName}`);
      
      console.log('📤 [PartListingModal] Uploading image:', fileName);
      await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(storageRef);

      setSelectedParts(selectedParts.map(p => 
        p.id === partId 
          ? { ...p, images: [...p.images, downloadUrl], uploadingImage: false }
          : p
      ));

      console.log('✅ [PartListingModal] Image uploaded:', downloadUrl);
    } catch (error) {
      console.error('❌ [PartListingModal] Error uploading image:', error);
      alert('Failed to upload image');
      setSelectedParts(selectedParts.map(p => 
        p.id === partId ? { ...p, uploadingImage: false } : p
      ));
    }
  };

  // Remove image from part
  const removeImage = (partId, imageIndex) => {
    setSelectedParts(selectedParts.map(p => 
      p.id === partId 
        ? { ...p, images: p.images.filter((_, idx) => idx !== imageIndex) }
        : p
    ));
  };

  // Submit parts to Firestore
  const handleSubmit = async () => {
    // Validation
    if (selectedParts.length === 0) {
      alert('Please add at least one part');
      return;
    }

    const invalidParts = selectedParts.filter(p => !p.price || p.images.length === 0);
    if (invalidParts.length > 0) {
      alert(`Please set price and add image for all parts.\nMissing: ${invalidParts.map(p => p.name).join(', ')}`);
      return;
    }

    setLoading(true);

    try {
      console.log('📤 [PartListingModal] Creating parts listings...');

      // Create Firestore documents for each part
      for (const part of selectedParts) {
        const partDoc = {
          partName: part.name,
          category: part.category,
          vehicleModel: `${vehicle.vehicle?.make} ${vehicle.vehicle?.model}`,
          vehicleId: vehicle.id,
          price: part.price,
          condition: part.condition,
          images: part.images,
          createdAt: serverTimestamp(),
          createdBy: user?.uid,
          status: 'available'
        };

        console.log(`📝 [PartListingModal] Saving part: ${part.name}`, partDoc);
        await addDoc(collection(db, 'parts'), partDoc);
      }

      // Update vehicle status to 'listed_parts'
      console.log('🔄 [PartListingModal] Updating vehicle status to listed_parts');
      await updateDoc(doc(db, 'vehicles', vehicle.id), {
        status: 'listed_parts',
        listedAt: serverTimestamp(),
        listedBy: user?.uid
      });

      console.log('✅ [PartListingModal] Parts listing completed successfully');
      setSuccessMessage(`✅ ${selectedParts.length} parts listed successfully!`);

      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);

    } catch (error) {
      console.error('❌ [PartListingModal] Error creating parts listing:', error);
      alert('Error creating parts listing: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end z-50 p-4">
      {/* Modal Container */}
      <div className="bg-slate-900 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-slate-700">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600/20 to-purple-600/20 border-b border-slate-700 px-6 py-4 flex items-center justify-between sticky top-0">
          <div className="flex items-center gap-3">
            <Package className="w-6 h-6 text-indigo-400" />
            <div>
              <h2 className="font-black text-white text-lg">Create Parts Listing</h2>
              <p className="text-xs text-slate-400">{vehicle.vehicle?.make} {vehicle.vehicle?.model}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="bg-emerald-500/30 border-b border-emerald-500 text-emerald-200 px-6 py-3 flex items-center gap-2 font-semibold">
            <CheckCircle className="w-5 h-5" />
            {successMessage}
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            
            {/* Vehicle Image Preview */}
            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
              <p className="text-xs font-semibold text-slate-400 uppercase mb-3">Vehicle Image</p>
              <div className="relative rounded-lg overflow-hidden bg-slate-900 h-32 flex items-center justify-center border border-slate-700">
                {vehicle.images?.length > 0 ? (
                  <img 
                    src={vehicle.images[0]} 
                    alt="Vehicle" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-12 h-12 text-slate-700" />
                )}
              </div>
            </div>

            {/* Available Parts to Add */}
            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
              <p className="text-xs font-semibold text-slate-400 uppercase mb-3">📦 Add Parts to Listing</p>
              <div className="grid grid-cols-2 gap-2">
                {AUTO_SUGGESTED_PARTS.map(part => {
                  const isSelected = selectedParts.find(p => p.id === part.id);
                  return (
                    <button
                      key={part.id}
                      onClick={() => !isSelected && addPart(part)}
                      disabled={isSelected}
                      className={`p-3 rounded-lg border-2 transition-all text-sm font-bold text-left flex items-start gap-2 ${
                        isSelected
                          ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200 cursor-not-allowed'
                          : 'bg-slate-700/40 border-slate-600 text-slate-300 hover:border-indigo-500 hover:bg-slate-700/60'
                      }`}
                    >
                      <span className="text-lg">{isSelected ? '✓' : '+'}</span>
                      <div>
                        <p className="text-xs">{part.name}</p>
                        <p className="text-[10px] text-slate-500 font-normal">{part.category}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Parts Details */}
            {selectedParts.length > 0 && (
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 space-y-4">
                <p className="text-xs font-semibold text-slate-400 uppercase">✅ Selected Parts ({selectedParts.length})</p>
                
                {selectedParts.map((part) => (
                  <div key={part.id} className="bg-slate-900/50 rounded-lg p-4 border border-slate-700 space-y-3">
                    {/* Part Header */}
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-white">{part.name}</h3>
                        <p className="text-xs text-slate-400">{part.category}</p>
                      </div>
                      <button
                        onClick={() => removePart(part.id)}
                        className="p-2 hover:bg-red-500/20 rounded-lg text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Price Input */}
                    <div>
                      <label className="text-xs font-semibold text-slate-400 uppercase block mb-2">Price (₹)</label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                          type="number"
                          value={part.price}
                          onChange={(e) => updatePartPrice(part.id, e.target.value)}
                          placeholder="Enter price"
                          className="w-full bg-slate-800 border border-slate-600 rounded-lg pl-8 pr-3 py-2 text-sm font-bold text-indigo-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/50"
                        />
                      </div>
                      {!part.price && <p className="text-xs text-red-400 mt-1">⚠️ Required</p>}
                    </div>

                    {/* Condition Select */}
                    <div>
                      <label className="text-xs font-semibold text-slate-400 uppercase block mb-2">Condition</label>
                      <select
                        value={part.condition}
                        onChange={(e) => updatePartCondition(part.id, e.target.value)}
                        className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm font-semibold text-slate-300 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="Good">Good</option>
                        <option value="Used">Used</option>
                        <option value="Scrap">Scrap</option>
                      </select>
                    </div>

                    {/* Image Upload */}
                    <div>
                      <label className="text-xs font-semibold text-slate-400 uppercase block mb-2">
                        Part Images ({part.images.length})
                      </label>

                      {/* Upload Button */}
                      <label className="block mb-3">
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files?.length > 0) {
                              handleImageUpload(part.id, e.target.files[0]);
                            }
                          }}
                          disabled={part.uploadingImage}
                          className="hidden"
                        />
                        <button
                          onClick={(e) => e.currentTarget.previousElementSibling.click()}
                          disabled={part.uploadingImage}
                          className="w-full py-2 border-2 border-dashed border-slate-600 rounded-lg hover:border-indigo-500 hover:bg-slate-800/50 transition-all flex items-center justify-center gap-2 text-slate-400 hover:text-indigo-400 font-semibold disabled:opacity-50"
                        >
                          <Upload className="w-4 h-4" />
                          {part.uploadingImage ? 'Uploading...' : 'Upload Image'}
                        </button>
                      </label>

                      {/* Image Previews */}
                      {part.images.length > 0 && (
                        <div className="grid grid-cols-4 gap-2">
                          {part.images.map((imgUrl, idx) => (
                            <div key={idx} className="relative rounded-lg overflow-hidden bg-slate-900 h-20 border border-slate-700 group">
                              <img 
                                src={imgUrl} 
                                alt={`Part ${idx}`} 
                                className="w-full h-full object-cover"
                              />
                              <button
                                onClick={() => removeImage(part.id, idx)}
                                className="absolute inset-0 bg-black/0 group-hover:bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                              >
                                <X className="w-4 h-4 text-white" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {part.images.length === 0 && (
                        <div className="text-xs text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          At least one image required
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Info Box */}
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 flex gap-3">
              <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-blue-300">
                <p className="font-semibold mb-1">Parts will be listed as "available" for sale.</p>
                <p>Customers can browse and inquire about parts. Vehicle status will change to "listed_parts".</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-slate-700 bg-slate-900/50 p-4 flex gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-600 text-slate-200 font-black rounded-lg transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || selectedParts.length === 0 || selectedParts.some(p => !p.price || p.images.length === 0)}
            className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed text-white font-black rounded-lg transition-all flex items-center justify-center gap-2"
          >
            <Zap className="w-5 h-5" />
            {loading ? 'Creating Listings...' : `List ${selectedParts.length} Part${selectedParts.length !== 1 ? 's' : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PartListingModal;
