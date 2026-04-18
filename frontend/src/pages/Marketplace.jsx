import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, ShieldCheck, Flame, Star, Package, Clock, Shield, Car, Settings, ChevronLeft, LayoutGrid, CheckCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { useListing } from '@backend/context/ListingContext';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = ['All', 'Car Parts', 'Bike Parts', 'Rickshaw Parts', 'Engine', 'Tyres'];

const SkeletonCard = () => (
  <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
    <div className="h-48 md:h-56 bg-gray-200 relative overflow-hidden">
      <motion.div 
        animate={{ x: ['-100%', '200%'] }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12"
      />
    </div>
    <div className="p-5 space-y-4">
      <div className="h-6 bg-gray-200 rounded-md w-3/4 relative overflow-hidden">
        <motion.div animate={{ x: ['-100%', '200%'] }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }} className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12" />
      </div>
      <div className="h-4 bg-gray-100 rounded-md w-1/2" />
      <div className="pt-4 flex justify-between items-end">
        <div className="h-8 bg-gray-200 rounded-md w-1/3" />
        <div className="h-10 bg-gray-200 rounded-xl w-1/3" />
      </div>
    </div>
  </div>
);

const Marketplace = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const { subscribeToMarketplaceListings } = useListing();
  const navigate = useNavigate();

  const handleSwitchMode = () => {
    localStorage.setItem('userIntent', 'SELL');
    navigate('/dashboard');
  };

  useEffect(() => {
    const unsub = subscribeToMarketplaceListings((data) => {
      const sorted = [...data].sort((a,b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
      setItems(sorted);
      setLoading(false);
    });
    return () => unsub();
  }, [subscribeToMarketplaceListings]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 20 } }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 50 }} 
      animate={{ opacity: 1, x: 0 }} 
      exit={{ opacity: 0, x: -50 }}
      transition={{ type: 'spring', bounce: 0, tracking: 0.5 }}
      className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-[#16A34A]/20 pb-24"
    >
      {/* Top Header */}
      <div className="bg-white border-b border-gray-200 px-5 flex items-center justify-between h-16 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Link to="/select-intent" className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full text-gray-600 hover:bg-gray-200 transition">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-extrabold text-lg tracking-tight">Auto Parts Marketplace</h1>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleSwitchMode} className="text-[10px] font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg transition-colors border border-gray-300 uppercase tracking-widest hidden sm:block">
            ⇄ Switch to Sell
          </button>
          <div className="bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-blue-600"/>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider hidden sm:inline">Buyer Protection</span>
          </div>
        </div>
      </div>

      {/* Sticky Search Bar */}
      <div className="sticky top-16 z-40 bg-gray-50/90 backdrop-blur-md pt-5 pb-3 px-5 border-b border-gray-200/50">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search parts for cars, bikes, or rickshaws..." 
              className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 hover:border-blue-300 focus:border-blue-500 rounded-2xl text-sm md:text-base font-semibold text-gray-900 outline-none shadow-sm transition-all"
            />
          </div>

          {/* Horizontal Scroll Categories */}
          <div className="flex overflow-x-auto hide-scrollbar gap-2 mt-4 pb-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex-shrink-0 px-5 py-2 rounded-xl text-sm font-bold transition-all ${
                  activeCategory === cat 
                  ? 'bg-gray-900 text-white shadow-md' 
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-5 pt-6">
        
        {loading ? (
          <div className="space-y-6">
            <div className="flex items-center justify-center gap-2 mb-8 text-gray-500">
              <Search className="w-5 h-5 animate-pulse text-blue-500" />
              <span className="text-sm font-bold uppercase tracking-widest">Scanning available parts...</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map(idx => <SkeletonCard key={idx} />)}
            </div>
          </div>
        ) : (
          <motion.div 
            variants={containerVariants} 
            initial="hidden" 
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {items.map((item) => (
              <motion.div 
                key={item.id} 
                variants={itemVariants}
                whileHover={{ y: -4, scale: 1.01 }}
                className="bg-white border border-gray-200 rounded-[1.5rem] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col"
              >
                {/* Image Area */}
                <div className="relative h-56 w-full bg-gray-100 overflow-hidden">
                  {item.images?.[0] ? (
                    <img 
                      src={item.images[0]} 
                      alt="Product" 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Car className="w-12 h-12 text-gray-300" />
                    </div>
                  )}
                  
                  {/* Tags */}
                  <div className="absolute top-3 left-3 flex flex-col gap-2">
                    <span className="px-2.5 py-1 bg-white/90 backdrop-blur-sm border border-emerald-200 rounded-lg text-[10px] font-black uppercase tracking-wider text-gray-800 flex items-center gap-1 shadow-sm">
                      <CheckCircle className="w-3 h-3 text-[#16A34A]" /> AI Verified
                    </span>
                  </div>

                  <div className="absolute bottom-3 right-3 bg-gray-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider font-bold text-white flex items-center gap-1.5 shadow-sm">
                    <Settings className="w-3 h-3"/> Verified Part
                  </div>
                </div>

                {/* Content Area */}
                <div className="p-5 flex-1 flex flex-col relative z-10 bg-white">
                  
                  <div className="mb-4">
                    <h3 className="text-xl font-extrabold text-gray-900 leading-tight mb-1">
                      OEM Component - {item.vehicle?.year} {item.vehicle?.make} {item.vehicle?.model}
                    </h3>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Source: ReAuto Verified Inventory
                    </p>
                  </div>

                  <div className="flex justify-between items-end mb-6 mt-auto">
                    <div>
                      <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1 mb-1">
                        <Package className="w-3.5 h-3.5" /> High Quality
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-gray-900">₹{item.valuation?.postDamageValue?.toLocaleString() || "1,200"}</p>
                    </div>
                  </div>

                  <button className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors flex justify-center items-center gap-2 group-hover:bg-blue-800 shadow-sm">
                    Buy Now
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

    </motion.div>
  );
};

export default Marketplace;
