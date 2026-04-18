import React from 'react';
import { motion } from 'framer-motion';
import { Car, Package, ArrowRight, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SelectIntent = () => {
  const navigate = useNavigate();

  const handleSelect = (intent) => {
    localStorage.setItem('userIntent', intent);
    if (intent === 'PARTS') {
      navigate('/marketplace');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center font-sans p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-100 rounded-full blur-[100px] pointer-events-none opacity-40" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-100 rounded-full blur-[100px] pointer-events-none opacity-40" />

      <div className="max-w-4xl w-full z-10 text-center">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight mb-3">
            What brings you here today?
          </h1>
          <p className="text-lg text-gray-500 font-medium mb-12">
            Select your goal to customize your ReAuto experience.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {/* Sell Car Intent */}
          <motion.button 
            onClick={() => handleSelect('SELL')}
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
            className="bg-white border-2 border-transparent hover:border-[#16A34A] rounded-[2rem] p-8 shadow-sm hover:shadow-xl transition-all group text-left flex flex-col items-start w-full relative overflow-hidden active:scale-95"
          >
            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 border border-emerald-100 group-hover:scale-110 transition-transform">
              <Car className="w-8 h-8 text-[#16A34A]" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-2">Sell Your Car Instantly</h2>
            <p className="text-gray-500 font-medium mb-4">
              Get an instant AI-based valuation. Our agent will inspect your vehicle and we will handle pickup and RTO process.
            </p>
            <ul className="space-y-2 mb-2">
              <li className="flex items-center gap-2 text-sm text-gray-600 font-semibold"><Check className="w-4 h-4 text-[#16A34A]" /> Free doorstep inspection</li>
              <li className="flex items-center gap-2 text-sm text-gray-600 font-semibold"><Check className="w-4 h-4 text-[#16A34A]" /> Instant price offer</li>
              <li className="flex items-center gap-2 text-sm text-gray-600 font-semibold"><Check className="w-4 h-4 text-[#16A34A]" /> We handle RTO & paperwork</li>
            </ul>
            <div className="mt-auto pt-6 text-[#16A34A] font-bold flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0">
              Get Price Now <ArrowRight className="w-4 h-4" />
            </div>
          </motion.button>

          {/* Parts Intent */}
          <motion.button 
            onClick={() => handleSelect('PARTS')}
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="bg-white border-2 border-transparent hover:border-blue-500 rounded-[2rem] p-8 shadow-sm hover:shadow-xl transition-all group text-left flex flex-col items-start w-full relative overflow-hidden active:scale-95"
          >
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 border border-blue-100 group-hover:scale-110 transition-transform">
              <Package className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-2">Buy Auto Parts</h2>
            <p className="text-gray-500 font-medium">
              Find affordable spare parts for cars, bikes, and rickshaws using AI recommendations.
            </p>
            <div className="mt-8 text-blue-600 font-bold flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0">
              Browse Parts <ArrowRight className="w-4 h-4" />
            </div>
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default SelectIntent;
