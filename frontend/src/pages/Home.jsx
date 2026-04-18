import React, { useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, animate, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, ShieldCheck, Cpu, CheckCircle, Flame, 
  MapPin, PackageOpen, AlertCircle
} from 'lucide-react';

const CountUpNumber = ({ value, prefix = "₹" }) => {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest).toLocaleString('en-IN'));
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, margin: "0px" });

  useEffect(() => {
    if (isInView) {
      animate(count, value, { duration: 1.5, ease: "easeOut" });
    }
  }, [isInView, value, count]);

  return <motion.span ref={ref}>{prefix}<motion.span>{rounded}</motion.span></motion.span>;
};

const TickerText = () => {
  const items = [
    "⚡ Ashutosh just got ₹2.2L offer",
    "⚙️ Honda City Engine sold in 3m",
    "🔥 2019 Maruti Swift listed",
    "💰 ₹85,000 payout processed"
  ];
  return (
    <div className="w-full bg-[#16A34A] text-white py-1.5 overflow-hidden flex items-center shadow-sm">
      <motion.div 
        animate={{ x: ["0%", "-50%"] }} 
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        className="whitespace-nowrap flex"
      >
        {[...items, ...items, ...items, ...items].map((text, i) => (
          <span key={i} className="mx-10 text-xs font-bold uppercase tracking-widest">{text}</span>
        ))}
      </motion.div>
    </div>
  );
};

const FadeUp = ({ children, delay = 0, className = "" }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-20px" }}
    transition={{ duration: 0.5, delay, ease: "easeOut" }}
    className={className}
  >
    {children}
  </motion.div>
);

const InteractiveValueDemo = () => {
  const [analyzing, setAnalyzing] = useState(false);
  const [complete, setComplete] = useState(false);

  const handleEstimate = () => {
    setAnalyzing(true);
    setTimeout(() => {
      setAnalyzing(false);
      setComplete(true);
    }, 1000);
  };

  return (
    <div className="bg-white rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.06)] border border-gray-100 overflow-hidden w-full">
      <div className="bg-gray-50 border-b border-gray-100 p-4 shrink-0 flex items-center gap-3">
        <Cpu className="w-5 h-5 text-[#16A34A]"/>
        <span className="text-sm font-bold text-gray-800 uppercase tracking-widest">Neural Evaluator</span>
      </div>
      
      <div className="p-6 md:p-8 relative">
        <AnimatePresence mode="wait">
          {!complete ? (
            <motion.div 
              key="form"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-4"
            >
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Vehicle Make & Model</label>
                <input type="text" placeholder="e.g. Hyundai i20" className="w-full p-3 rounded-lg bg-gray-50 border border-gray-200 outline-none focus:border-[#16A34A] transition text-sm font-semibold text-gray-800" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Registration Year</label>
                <input type="number" placeholder="2019" className="w-full p-3 rounded-lg bg-gray-50 border border-gray-200 outline-none focus:border-[#16A34A] transition text-sm font-semibold text-gray-800" />
              </div>
              <button 
                onClick={handleEstimate}
                disabled={analyzing}
                className="w-full mt-4 bg-black text-white hover:bg-[#16A34A] py-3.5 rounded-lg font-bold transition-colors flex items-center justify-center gap-2"
              >
                {analyzing ? <span className="animate-pulse">Processing Telemetry...</span> : 'Calculate Instant Value'}
              </button>
            </motion.div>
          ) : (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="grid gap-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="text-xs font-bold text-gray-500 uppercase">Standard Yard Scrap</span>
                  <span className="text-sm font-bold text-gray-400 line-through"><CountUpNumber value={25000}/></span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border-l-4 border-l-black border-y border-r border-gray-200 shadow-sm">
                  <span className="text-sm font-black text-gray-900">AI Direct Buyout</span>
                  <span className="text-lg font-black text-black"><CountUpNumber value={185000}/></span>
                </div>
                <div className="flex justify-between items-center p-4 bg-emerald-50 rounded-lg border-l-4 border-l-[#16A34A] border-y border-r border-[#16A34A]/20 shadow-md">
                  <div>
                    <span className="text-sm font-black text-[#16A34A] flex items-center gap-1">Salvage & Parts Potential</span>
                    <span className="text-[10px] uppercase font-bold text-emerald-600 mt-0.5">Maximized ROI</span>
                  </div>
                  <span className="text-2xl font-black text-[#16A34A]"><CountUpNumber value={240000}/></span>
                </div>
              </div>
              <button onClick={() => setComplete(false)} className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-xs font-bold uppercase transition-colors mt-2">
                Evaluate Another Asset
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// Requires AnimatePresence import
import { AnimatePresence } from 'framer-motion';

const Home = () => {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-gray-900 font-sans selection:bg-[#16A34A]/20">
      <TickerText />
      
      {/* Sticky Header */}
      <header className="sticky top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 transition-all">
        <div className="max-w-6xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black rounded flex items-center justify-center">
              <span className="text-white font-bold text-lg leading-none">R</span>
            </div>
            <span className="font-extrabold text-xl tracking-tight">ReAuto</span>
            <div className="hidden md:flex ml-8 items-center gap-6">
              <Link to="/upload" className="font-semibold text-sm text-gray-500 hover:text-black transition">Sell Vehicle</Link>
              <Link to="/marketplace" className="font-semibold text-sm text-gray-500 hover:text-black transition">Marketplace</Link>
            </div>
          </div>
          <Link to="/login" className="px-5 py-2 rounded-lg bg-gray-900 hover:bg-black text-white font-bold text-sm shadow-sm transition-colors">
            Portals
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6">
        
        {/* HERO SECTION / EVALUATOR SPLIT */}
        <section className="py-16 md:py-20 grid lg:grid-cols-12 gap-12 items-center border-b border-gray-100 relative overflow-hidden min-h-[600px] lg:min-h-[700px]">
          
          {/* VIDEO BACKGROUND LAYER (LEFT SIDE) */}
          <div className="absolute inset-y-0 left-0 lg:col-span-7 w-full lg:w-auto overflow-hidden -z-5">
            {/* Video element */}
            <motion.video
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="absolute inset-0 w-full h-full object-cover"
              autoPlay
              muted
              loop
              playsInline
            >
              <source src="/bmw.mp4" type="video/mp4" />
            </motion.video>
            
            {/* Dark gradient overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/50 to-black/40" />
            
            {/* Subtle zoom animation for cinematic feel */}
            <motion.div
              animate={{ scale: [1.05, 1.1] }}
              transition={{ duration: 14, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
              className="absolute inset-0"
            />
            
            {/* Optional: AI scan line animation */}
            <motion.div
              animate={{ x: ["0%", "100%"] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 h-1 bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent top-1/3"
            />
          </div>

          {/* CONTENT LAYER - TEXT ON LEFT */}
          <div className="lg:col-span-7 space-y-6 relative z-10">
            <FadeUp>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-100 shadow-sm">
                <ShieldCheck className="w-4 h-4"/>
                <span className="text-[10px] font-black tracking-widest uppercase">AI-Backed Valuations</span>
              </div>
            </FadeUp>
            
            <FadeUp delay={0.1}>
              <h1 className="text-5xl md:text-6xl font-black leading-[1.1] tracking-tight text-gray-900">
                Turn Your Car Into <br /> 
                <span className="text-[#16A34A]">Instant Liquidity.</span>
              </h1>
            </FadeUp>
            
            <FadeUp delay={0.2} className="max-w-lg">
              <p className="text-lg text-gray-500 font-medium leading-relaxed">
                Don't guess your vehicle's value. See it mathematically. Our algorithms identify exact market demand to maximize your return—whether you sell whole or break it into parts.
              </p>
            </FadeUp>
            
            <FadeUp delay={0.3} className="flex flex-wrap items-center gap-4 pt-2">
              <Link to="/upload" className="px-6 py-3.5 bg-[#16A34A] text-white rounded-xl font-bold hover:bg-[#15803d] transition-colors shadow-md">
                Get Started Now
              </Link>
              <div className="flex items-center gap-4 text-sm font-semibold text-gray-500">
                <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-[#16A34A]"/> No Hidden Fees</span>
                <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-[#16A34A]"/> 48hr Payout</span>
              </div>
            </FadeUp>
          </div>

          {/* FORM CARD LAYER - RIGHT SIDE (ELEVATED OVER VIDEO) */}
          <div className="lg:col-span-5 relative z-20">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent blur-2xl rounded-full" />
            <FadeUp delay={0.4}>
              <InteractiveValueDemo />
            </FadeUp>
          </div>
        </section>

        {/* DECISION MATRIX */}
        <section className="py-16 border-b border-gray-100">
          <div className="mb-10 lg:flex lg:justify-between lg:items-end">
            <FadeUp>
              <h2 className="text-3xl font-black tracking-tight mb-2">Automated Exit Strategies</h2>
              <p className="text-gray-500 font-medium text-sm">Upload once. Choose the path that maximizes your profit.</p>
            </FadeUp>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <FadeUp delay={0.1}>
              <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm hover:border-gray-300 transition-colors h-full flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 bg-gray-100 text-gray-800 rounded-xl flex items-center justify-center mb-6">
                    <Cpu className="w-6 h-6"/>
                  </div>
                  <h3 className="text-2xl font-black mb-3 text-gray-900">Direct Buyout</h3>
                  <p className="text-gray-500 mb-6 text-sm leading-relaxed">Accept the algorithmic baseline offer immediately. Skip negotiations and secure funds directly to your account within two business days.</p>
                </div>
                <Link to="/upload" className="w-full text-center py-3 bg-gray-100 text-gray-800 hover:bg-gray-200 font-bold rounded-lg transition-colors text-sm">
                  Execute Instant Sale
                </Link>
              </div>
            </FadeUp>

            <FadeUp delay={0.2}>
              <div className="bg-white p-8 rounded-2xl border-2 border-[#16A34A]/20 shadow-[0_10px_30px_rgba(22,163,74,0.08)] hover:border-[#16A34A]/50 transition-colors relative overflow-hidden h-full flex flex-col justify-between group">
                <div className="absolute top-0 right-0 bg-[#16A34A] text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-bl-lg">Recommended</div>
                <div>
                  <div className="w-12 h-12 bg-emerald-50 text-[#16A34A] rounded-xl flex items-center justify-center mb-6">
                    <PackageOpen className="w-6 h-6"/>
                  </div>
                  <h3 className="text-2xl font-black mb-3 text-gray-900 group-hover:text-[#16A34A] transition-colors">Micro-Marketplace Distribution</h3>
                  <p className="text-gray-500 mb-4 text-sm leading-relaxed">Dismantle the asset virtually. Our AI parses your vehicle into high-demand components and prices them individually for maximum return.</p>
                  <ul className="mb-8 space-y-2">
                    <li className="flex items-center gap-2 text-gray-600 text-xs font-bold"><CheckCircle className="w-3.5 h-3.5 text-[#16A34A]"/> Algorithmic Pricing Engine</li>
                    <li className="flex items-center gap-2 text-gray-600 text-xs font-bold"><CheckCircle className="w-3.5 h-3.5 text-[#16A34A]"/> Automated Buyer Matching</li>
                  </ul>
                </div>
                <Link to="/upload" className="w-full text-center py-3 bg-[#16A34A] text-white hover:bg-[#15803d] font-bold rounded-lg transition-colors text-sm shadow-md">
                  Deploy to Marketplace
                </Link>
              </div>
            </FadeUp>
          </div>
        </section>

        {/* MARKETPLACE INVENTORY PREVIEW */}
        <section className="py-16">
          <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <FadeUp>
              <h2 className="text-3xl font-black tracking-tight mb-2">Live Exchange</h2>
              <p className="text-gray-500 font-medium text-sm border-l-2 border-[#16A34A] pl-3">Sourced and verified by ReAuto engines.</p>
            </FadeUp>
            <FadeUp delay={0.1}>
              <Link to="/marketplace" className="inline-flex items-center gap-2 text-[#16A34A] font-bold text-sm bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-lg transition-colors">
                View Deep Catalog <ArrowRight className="w-4 h-4"/>
              </Link>
            </FadeUp>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { t: 'Front Bumper Assembly', p: '12,499', img: '/frontbumper.jpg', stat: 'High Match' },
              { t: 'Engine Block (V8 5.0L)', p: '85,000', img: '/v8-engine.jpg', stat: 'Verified' },
              { t: 'Alloy Wheels (OEM Set)', p: '24,000', img: '/alloy-wheels.jpg', stat: 'Ready' }
            ].map((p, i) => (
              <FadeUp key={i} delay={0.1 * i} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md hover:border-[#16A34A]/30 transition-all flex flex-col">
                <div className="h-40 overflow-hidden relative bg-gray-100 shrink-0">
                  <div className="absolute top-3 left-3 z-10 px-2 py-1 bg-white/90 backdrop-blur-md rounded shadow-[0_2px_10px_rgba(0,0,0,0.1)] text-[10px] font-black text-gray-700 tracking-wider uppercase">
                    {p.stat}
                  </div>
                  <img src={p.img} alt={p.t} className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <h4 className="font-bold text-gray-900 text-sm mb-4 leading-snug tracking-tight">{p.t}</h4>
                  <div className="flex justify-between items-center mt-auto">
                    <span className="text-lg font-black text-[#16A34A]">₹{p.p}</span>
                    <button className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-800 text-xs font-bold rounded-md border border-gray-200 transition-colors">
                      Acquire
                    </button>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </section>

      </main>
      
      {/* SOLID CTA FOOTER */}
      <footer className="bg-gray-900 py-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tight">Convert assets to capital.</h2>
          <p className="text-gray-400 font-medium mb-8 text-sm">Join the network routing salvage to value faster than traditional chains.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/upload" className="px-8 py-3 bg-[#16A34A] hover:bg-[#15803d] text-white font-bold rounded-lg transition-colors">
              Initialize Valuation
            </Link>
            <Link to="/marketplace" className="px-8 py-3 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-lg border border-gray-700 transition-colors">
              Access Network
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
