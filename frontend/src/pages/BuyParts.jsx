import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ChevronLeft, ShoppingCart, Star, ShieldCheck, Zap
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const SUGGESTED_PARTS = [
  { id: 1, name: 'OEM Front Bumper Assembly', category: 'Bumper', price: 12500, condition: 'New - OEM', rating: 4.9, img: 'bg-emerald-50' },
  { id: 2, name: 'LED Headlight Cluster (Right)', category: 'Headlight', price: 8400, condition: 'Refurbished', rating: 4.7, img: 'bg-blue-50' },
  { id: 3, name: 'Side Door Panel Assembly', category: 'Door Panel', price: 15200, condition: 'Used - Excellent', rating: 4.5, img: 'bg-orange-50' },
  { id: 4, name: 'Rear Bumper Cover', category: 'Bumper', price: 4500, condition: 'New - Aftermarket', rating: 4.2, img: 'bg-gray-100' },
];

const BuyParts = () => {
  const [loading, setLoading] = useState(false);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 20 } }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans pb-24">
      {/* Top Header */}
      <div className="bg-white border-b border-gray-200 px-5 flex items-center justify-between h-16 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full text-gray-600 hover:bg-gray-200 transition">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-extrabold text-lg tracking-tight">Buy Parts</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-5 pt-8">
        
        <div className="mb-8 bg-blue-50/50 border border-blue-100 rounded-2xl p-6 relative overflow-hidden flex items-start gap-4">
            <div className="bg-white p-3 rounded-xl shadow-sm shrink-0">
                <Zap className="w-6 h-6 text-blue-600" />
            </div>
            <div>
                <h2 className="text-lg font-black text-gray-900 mb-1">AI Repair Suggestions</h2>
                <p className="text-gray-600 font-medium text-sm leading-relaxed">
                    Based on your vehicle's damage report, we found exact-match replacement parts. Buying directly through ReAuto guarantees fitment.
                </p>
            </div>
        </div>

        <motion.div 
            variants={containerVariants} 
            initial="hidden" 
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-5"
        >
          {SUGGESTED_PARTS.map((item) => (
            <motion.div 
              key={item.id} 
              variants={itemVariants}
              whileHover={{ y: -4 }}
              className="bg-white border border-gray-200 rounded-[20px] overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col group relative"
            >
              {/* Product Thumbnail Placeholder */}
              <div className={`h-40 w-full ${item.img} flex items-center justify-center border-b border-gray-100 relative`}>
                  <p className="text-gray-400 font-black uppercase tracking-widest text-xs opacity-50">{item.category}</p>
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-bold text-gray-900 shadow-sm border border-gray-200">
                      {item.condition}
                  </div>
              </div>

              {/* Data payload */}
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-[17px] font-extrabold text-gray-900 leading-tight mb-2">
                  {item.name}
                </h3>
                
                <div className="flex items-center gap-1 mb-5">
                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-current" />
                    <span className="text-xs font-bold text-gray-700">{item.rating}</span>
                </div>

                <div className="flex justify-between items-end mt-auto mb-4 border-t border-gray-50 pt-4">
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Price</p>
                    <p className="text-2xl font-black text-[#16A34A]">₹{item.price.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-blue-600 uppercase">
                    <ShieldCheck className="w-3.5 h-3.5" /> Guarantee
                  </div>
                </div>

                <button className="w-full py-3.5 bg-gray-900 hover:bg-black text-white font-extrabold rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2">
                  <ShoppingCart className="w-4 h-4" /> Buy Now
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default BuyParts;
