import React, { useState, useEffect, useRef } from 'react';
import { motion, useAnimation } from 'motion/react';
import { RotateCw, Sparkles, HelpCircle, Heart } from 'lucide-react';

interface InteractiveShowcaseProps {
  productId: string;
}

export const InteractiveShowcase: React.FC<InteractiveShowcaseProps> = ({ productId }) => {
  // ------------ Spinner Ring Interactive State ------------
  const [spinAngle, setSpinAngle] = useState(0);
  const [spinVelocity, setSpinVelocity] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number }[]>([]);
  const requestRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // ------------ Blooming Ring Interactive State ------------
  const [bloomStage, setBloomStage] = useState(0); // 0 to 100

  // ------------ Eternal Rose Box Interactive State ------------
  const [isBoxOpen, setIsBoxOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'closed' | 'open' | 'drawer'>('closed');

  // Sparkle generator for spinner ring
  const addSparkle = () => {
    const id = Date.now();
    const x = Math.random() * 200 - 100;
    const y = Math.random() * 200 - 100;
    setSparkles(prev => [...prev, { id, x, y }]);
    setTimeout(() => {
      setSparkles(prev => prev.filter(s => s.id !== id));
    }, 1200);
  };

  // Kinetic Physics Loop for Spinner
  useEffect(() => {
    const updatePhysics = (timestamp: number) => {
      if (lastTimeRef.current !== null) {
        const dt = (timestamp - lastTimeRef.current) / 1000;
        
        if (Math.abs(spinVelocity) > 0.1) {
          // Accelerate angle
          setSpinAngle(prev => (prev + spinVelocity * dt * 20) % 360);
          
          // Apply Friction
          setSpinVelocity(prev => prev * 0.96); 
          
          // Occasional random sparkles if spinning fast
          if (Math.abs(spinVelocity) > 100 && Math.random() < 0.15) {
            addSparkle();
          }
        } else if (spinVelocity !== 0) {
          setSpinVelocity(0);
          setIsSpinning(false);
        }
      }
      lastTimeRef.current = timestamp;
      requestRef.current = requestAnimationFrame(updatePhysics);
    };

    requestRef.current = requestAnimationFrame(updatePhysics);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [spinVelocity]);

  const handleFlickSpinner = () => {
    setIsSpinning(true);
    // Add positive or negative rotational impulse
    const impulse = (Math.random() * 150 + 200) * (Math.random() > 0.5 ? 1 : -1);
    setSpinVelocity(prev => prev + impulse);
    addSparkle();
  };

  const handleStopSpinner = () => {
    setSpinVelocity(0);
    setIsSpinning(false);
  };

  // Render Spinner
  if (productId === 'rng-spin-01') {
    return (
      <div className="flex flex-col items-center justify-center p-6 bg-stone-50 border border-stone-200 rounded-2xl shadow-sm text-center">
        <div className="flex items-center gap-1.5 mb-1 text-xs font-mono text-emerald-800 uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>Interactive Kinetic Studio</span>
        </div>
        <h4 className="text-sm font-semibold text-stone-800 mb-4 font-sans">
          Flick or spin the Interactive Rose Cam relieve stress!
        </h4>

        {/* Ring Wrapper */}
        <div className="relative w-64 h-64 flex items-center justify-center bg-white rounded-full border border-stone-100 shadow-inner mb-6">
          {/* Particles */}
          {sparkles.map(s => (
            <motion.div
              key={s.id}
              initial={{ scale: 0, opacity: 1, x: 0, y: 0 }}
              animate={{ scale: [1, 1.5, 0], opacity: [1, 0.8, 0], x: s.x, y: s.y }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="absolute text-amber-400 pointer-events-none"
            >
              ✦
            </motion.div>
          ))}

          {/* Static Ring Base Back */}
          <div className="absolute w-44 h-44 rounded-full border-12 border-stone-200 flex items-center justify-center opacity-70">
            <div className="w-36 h-36 rounded-full border border-dashed border-stone-300"></div>
          </div>

          {/* Spinning Outer Rose element */}
          <motion.div
            style={{ rotate: spinAngle }}
            onClick={handleFlickSpinner}
            className="relative z-10 w-44 h-44 cursor-grab active:cursor-grabbing flex items-center justify-center"
            whileHover={{ scale: 1.03 }}
          >
            {/* Elegant Vector SVG Rose */}
            <svg viewBox="0 0 100 100" className="w-36 h-36 drop-shadow-md">
              {/* Gold/Silver outer band shimmer */}
              <circle cx="50" cy="50" r="44" fill="none" stroke="#D1D5DB" strokeWidth="2" strokeDasharray="3 3"/>
              
              {/* Outer Petals */}
              <path d="M50 15 C35 15 35 35 50 40 C65 35 65 15 50 15 Z" fill="#FB7185" opacity="0.9" />
              <path d="M50 85 C35 85 35 65 50 60 C65 65 65 85 50 85 Z" fill="#FB7185" opacity="0.9" />
              <path d="M15 50 C15 35 35 35 40 50 C35 65 15 65 15 50 Z" fill="#F43F5E" opacity="0.9" />
              <path d="M85 50 C85 35 65 35 60 50 C65 65 85 65 85 50 Z" fill="#F43F5E" opacity="0.9" />

              {/* Intersecting petals */}
              <path d="M25 25 C20 40 40 45 50 35 C40 20 25 15 25 25 Z" fill="#FDA4AF" opacity="0.85" />
              <path d="M75 75 C80 60 60 55 50 65 C60 80 75 85 75 75 Z" fill="#FDA4AF" opacity="0.85" />
              <path d="M75 25 C80 40 60 45 50 35 C60 20 75 15 75 25 Z" fill="#FB7185" opacity="0.85" />
              <path d="M25 75 C20 60 40 55 50 65 C40 80 25 85 25 75 Z" fill="#FB7185" opacity="0.85" />

              {/* Central Rosebud Core */}
              <circle cx="50" cy="50" r="16" fill="#E11D48" />
              {/* Swirling lines on rose center */}
              <path d="M42 46 C45 42, 53 42, 56 47 C57 52, 49 56, 45 52 C44 48, 51 46, 52 49" fill="none" stroke="#FFE4E6" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="50" cy="50" r="4" fill="#FFF" opacity="0.9"/>
            </svg>
          </motion.div>

          {/* Static Ring Metal Band Front */}
          <div className="absolute pointer-events-none w-48 h-48 rounded-full border-8 border-stone-300 border-t-white border-b-stone-400 opacity-60"></div>
          
          <div className="absolute bottom-4 text-[10px] font-semibold text-stone-400 uppercase tracking-widest pointer-events-none">
            {isSpinning ? 'SPINNING ACTIVE' : 'TAP TO FLICK'}
          </div>
        </div>

        {/* Physics Controls */}
        <div className="flex gap-2">
          <button
            onClick={handleFlickSpinner}
            className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-rose-600 rounded-lg hover:bg-rose-700 active:scale-95 transition"
          >
            <RotateCw className="w-3.5 h-3.5 animate-spin-slow" />
            Impulse Spin
          </button>
          {isSpinning && (
            <button
              onClick={handleStopSpinner}
              className="px-4 py-2 text-xs font-medium text-stone-600 bg-stone-200 rounded-lg hover:bg-stone-300 transition"
            >
              Halt Dampen
            </button>
          )}
        </div>
        <div className="mt-3 text-[10px] text-stone-400">
          Current RPM estimation: <span className="font-mono text-rose-500 font-bold">{Math.round(Math.abs(spinVelocity))}</span>
        </div>
      </div>
    );
  }

  // Render Blooming Ring
  if (productId === 'rng-bloom-02') {
    return (
      <div className="flex flex-col items-center justify-center p-6 bg-stone-50 border border-stone-200 rounded-2xl shadow-sm text-center">
        <div className="flex items-center gap-1.5 mb-1 text-xs font-mono text-emerald-800 uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>Interactive Micro-Mechanics</span>
        </div>
        <h4 className="text-sm font-semibold text-stone-800 mb-4 font-sans">
          Slide the leaf throttle to watch the mechanical rose bud bloom
        </h4>

        {/* Bloom Frame */}
        <div className="relative w-64 h-64 flex items-center justify-center bg-white rounded-full border border-stone-100 shadow-inner mb-4">
          
          {/* Stem base vector background */}
          <svg viewBox="0 0 100 100" className="absolute w-52 h-52 pointer-events-none z-0">
            <path d="M50 75 Q48 90 40 95" fill="none" stroke="#166534" strokeWidth="3" strokeLinecap="round"/>
            {/* Left Leaf */}
            <path d="M49 82 Q30 75 35 60 C37 72 45 78 49 82" fill="#15803D"/>
            {/* Right Leaf */}
            <path d="M51 84 Q70 78 65 62 C63 74 55 80 51 84" fill="#15803D"/>
          </svg>

          {/* Blooming petals SVG */}
          <div className="relative z-10 w-44 h-44 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-36 h-36">
              {/* Central Diamond that reveals gradually */}
              <g style={{ opacity: bloomStage / 100, scale: bloomStage / 100 }}>
                <defs>
                  <radialGradient id="diamondGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="70%" stopColor="#E0F2FE" />
                    <stop offset="100%" stopColor="#38BDF8" />
                  </radialGradient>
                </defs>
                <circle cx="50" cy="50" r="14" fill="url(#diamondGrad)"/>
                <polygon points="50,38 58,45 55,55 45,55 42,45" fill="none" stroke="#FFFFFF" strokeWidth="1"/>
                <span className="text-[5px]">💎</span>
              </g>

              {/* Outer Petals moving out based on bloomStage */}
              {/* Petal 1 Top */}
              <path 
                d="M50 50 Q30 35 50 15 Q70 35 50 50 Z" 
                fill="#F43F5E" 
                style={{ 
                  transformOrigin: '50px 50px',
                  transform: `translateY(-${bloomStage * 0.12}px) scale(${1 + bloomStage * 0.002})` 
                }}
              />
              {/* Petal 2 Bottom */}
              <path 
                d="M50 50 Q30 65 50 85 Q70 65 50 50 Z" 
                fill="#F43F5E" 
                style={{ 
                  transformOrigin: '50px 50px',
                  transform: `translateY(${bloomStage * 0.12}px) scale(${1 + bloomStage * 0.002})` 
                }}
              />
              {/* Petal 3 Left */}
              <path 
                d="M50 50 Q35 30 15 50 Q35 70 50 50 Z" 
                fill="#E11D48" 
                style={{ 
                  transformOrigin: '50px 50px',
                  transform: `translateX(-${bloomStage * 0.12}px) scale(${1 + bloomStage * 0.002})` 
                }}
              />
              {/* Petal 4 Right */}
              <path 
                d="M50 50 Q65 30 85 50 Q65 70 50 50 Z" 
                fill="#E11D48" 
                style={{ 
                  transformOrigin: '50px 50px',
                  transform: `translateX(${bloomStage * 0.12}px) scale(${1 + bloomStage * 0.002})` 
                }}
              />

              {/* Inner Petals layered slightly inside, opening slower */}
              <path 
                d="M50 50 Q40 40 50 30 Q60 40 50 50 Z" 
                fill="#FB7185" 
                style={{ 
                  transformOrigin: '50px 50px',
                  transform: `rotate(${45 + bloomStage * 0.1}deg) translateY(-${bloomStage * 0.06}px) scale(${0.8 + bloomStage * 0.003})` 
                }}
              />
              <path 
                d="M50 50 Q40 60 50 70 Q60 60 50 50 Z" 
                fill="#FB7185" 
                style={{ 
                  transformOrigin: '50px 50px',
                  transform: `rotate(${225 + bloomStage * 0.1}deg) translateY(-${bloomStage * 0.06}px) scale(${0.8 + bloomStage * 0.003})` 
                }}
              />

              {/* Bud crown */}
              <circle cx="50" cy="50" r="6" fill="#BE123C" style={{ opacity: Math.max(0, 1 - (bloomStage / 40)) }} />
            </svg>
          </div>

          <div className="absolute bottom-4 text-[10px] font-semibold text-rose-400 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
            {bloomStage === 100 ? '🌹 FULLY BLOOMED! 💎' : bloomStage > 0 ? 'BLOOMING...' : 'TIGHT ROSEBUD'}
          </div>
        </div>

        {/* Slide Regulator */}
        <div className="w-full max-w-sm px-4">
          <div className="flex justify-between text-xs text-stone-500 mb-1 font-mono">
            <span>Squeeze (Closed)</span>
            <span>Unfold (100% Bloom)</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={bloomStage}
            onChange={(e) => setBloomStage(Number(e.target.value))}
            className="w-full h-1.5 bg-stone-200 accent-rose-600 rounded-lg appearance-none cursor-ew-resize"
          />
          <div className="flex justify-center gap-2 mt-4">
            <button
              onClick={() => setBloomStage(0)}
              className="px-3 py-1 text-xs text-stone-500 bg-white border border-stone-200 rounded hover:bg-stone-50 transition"
            >
              Reset Bud
            </button>
            <button
              onClick={() => {
                // Animate bloom increment
                let progress = 0;
                const interval = setInterval(() => {
                  progress += 4;
                  if (progress <= 100) {
                    setBloomStage(progress);
                  } else {
                    clearInterval(interval);
                  }
                }, 20);
              }}
              className="flex items-center gap-1.5 px-3 py-1 text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded hover:bg-rose-100 transition"
            >
              <Heart className="w-3 h-3 fill-rose-600" />
              Automate Bloom
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render Eternal Rose Showcase Box
  if (productId === 'box-eternal-03') {
    return (
      <div className="flex flex-col items-center justify-center p-6 bg-stone-50 border border-stone-200 rounded-2xl shadow-sm">
        <div className="flex items-center gap-1.5 mb-1 text-xs font-mono text-emerald-800 uppercase tracking-widest text-center">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>Multimodal Unboxing Studio</span>
        </div>
        <h4 className="text-sm font-semibold text-stone-800 mb-4 font-sans text-center">
          Tug the luxury drawers or casings to inspect the hidden romance
        </h4>

        {/* Box Stages Selector Tab */}
        <div className="flex bg-stone-200 p-0.5 rounded-lg mb-6 w-full max-w-xs">
          {(['closed', 'open', 'drawer'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setIsBoxOpen(tab !== 'closed');
              }}
              className={`flex-1 text-center capitalize py-1 text-xs font-semibold rounded-md transition ${
                activeTab === tab 
                  ? 'bg-emerald-800 text-white shadow-sm' 
                  : 'text-stone-600 hover:text-stone-800'
              }`}
            >
              {tab === 'closed' ? 'Closed' : tab === 'open' ? 'Dome Open' : 'Pull Drawer'}
            </button>
          ))}
        </div>

        {/* Visual Box Frame */}
        <div className="relative w-64 h-64 bg-white rounded-xl border border-stone-100 shadow-inner flex flex-col items-center justify-between p-4 mb-4">
          
          {/* Main green leather structure mockup */}
          <div className="relative w-40 h-44 bg-emerald-950 border-4 border-emerald-900 rounded-lg shadow-xl overflow-hidden flex flex-col transition-all duration-500">
            {/* Box Lid Joint indicator */}
            <div className="absolute left-0 right-0 top-1/2 h-1 bg-amber-400/60 z-10 pointer-events-none"></div>

            {/* UPPER Showcase Chamber (holds the Rose) */}
            <div className="relative h-1/2 w-full bg-emerald-900 flex items-center justify-center overflow-hidden border-b-2 border-emerald-950">
              {/* Glass dome highlights */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent opacity-30 pointer-events-none z-10"></div>
              
              {/* Glass Lid opening layer */}
              <div 
                className={`absolute inset-0 bg-emerald-950/80 transition-all duration-700 z-10 ${
                  activeTab !== 'closed' ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
                }`}
              ></div>

              {/* Ecuadorian Preserved Rose SVG */}
              <div className="relative w-16 h-16 scale-90">
                {/* Petals */}
                <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
                  <path d="M50 50 C25 25, 25 75, 50 50 Z" fill="#9F1239" />
                  <path d="M50 50 C75 25, 75 75, 50 50 Z" fill="#9F1239" />
                  <path d="M50 50 C25 25, 75 25, 50 50 Z" fill="#BE123C" />
                  <path d="M50 50 C25 75, 75 75, 50 50 Z" fill="#BE123C" />
                  
                  {/* Swirl Inner */}
                  <circle cx="50" cy="50" r="14" fill="#E11D48" />
                  <path d="M44 48 Q50 40 56 48 T44 48" fill="#F43F5E"/>
                  <circle cx="50" cy="50" r="6" fill="#881337" />
                  
                  {/* Drops of dew */}
                  <circle cx="42" cy="45" r="1.5" fill="#FFF" opacity="0.8"/>
                  <circle cx="54" cy="56" r="1" fill="#FFF" opacity="0.8"/>
                </svg>
                {/* Moss Bed bottom */}
                <div className="absolute -bottom-2 left-0 right-0 h-3 bg-green-800 rounded-full blur-[1px]"></div>
              </div>
            </div>

            {/* LOWER Drawer component (reveals the pendant) */}
            <div className="relative h-1/2 w-full bg-stone-900 border-t border-emerald-950 flex items-center justify-center p-2">
              
              {/* Pull Drawer Overlay sliding forward */}
              <div 
                className={`absolute bottom-0 left-0 right-0 bg-emerald-950 border-t-2 border-emerald-900 transition-all duration-700 flex flex-col justify-between p-2 shadow-2xl z-20 ${
                  activeTab === 'drawer' ? 'h-[140%] translate-y-6 rotate-x-12 scale-105' : 'h-full translate-y-0'
                }`}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Gold Knob / Pull Drawer Ring */}
                <div className="mx-auto w-4 h-4 bg-amber-400 border border-amber-500 rounded-full flex items-center justify-center cursor-pointer shadow">
                  <div className="w-2 h-2 rounded-full border border-amber-600"></div>
                </div>

                {/* Inner Drawer velvet base containing pendant (only visible when pulled) */}
                <div className="w-full h-16 bg-red-950 rounded border border-red-900 flex flex-col items-center justify-center p-1 relative overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(circle,_#991b1b_0%,_#450a0a_100%)] opacity-80"></div>
                  
                  {/* Golden necklace wire & Pendant sparkles */}
                  <div className="relative z-10 flex flex-col items-center">
                    {/* Golden chains SVG */}
                    <svg viewBox="0 0 100 20" className="w-20 h-2">
                      <path d="M10 2 Q50 18 90 2" fill="none" stroke="#FBBF24" strokeWidth="1" strokeDasharray="1.5 1"/>
                    </svg>
                    {/* Glowing gold rose bud necklace stem */}
                    <svg viewBox="0 0 50 50" className="w-8 h-8 drop-shadow-[0_0_4px_rgba(251,191,36,0.8)]">
                      <path d="M25 5 L28 15 C26 22 25 28 25 35" fill="none" stroke="#FBBF24" strokeWidth="2"/>
                      <path d="M25 15 C21 16 19 21 21 25" fill="none" stroke="#FBBF24" strokeWidth="1.5"/>
                      <path d="M25 25 C29 26 31 21 29 17" fill="none" stroke="#FBBF24" strokeWidth="1.5"/>
                      {/* Rose Bud Top */}
                      <path d="M25 5 C18 5 21 15 25 15 C29 15 32 5 25 5 Z" fill="#FBBF24" />
                      <circle cx="25" cy="8" r="1.5" fill="#FFF"/>
                    </svg>
                    <span className="text-[7px] text-amber-300 font-bold tracking-widest mt-0.5">18K ROSE INCLUDED</span>
                  </div>
                </div>

                <div className="text-[7px] text-stone-400 text-center font-mono">
                  {activeTab === 'drawer' ? 'DRAWER EXTENDED' : 'VELVET DRAWER'}
                </div>
              </div>

            </div>
          </div>

          <div className="text-[10px] text-emerald-800 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 flex items-center gap-1">
            <span className="inline-block w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
            {activeTab === 'closed' 
              ? 'Stage 1: Sealed Presentation Casing' 
              : activeTab === 'open' 
                ? 'Stage 2: Preserved Ecuadorian Bloom' 
                : 'Stage 3: 18K Hidden Rose Pendant Unlocked!'}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              setActiveTab('open');
              setIsBoxOpen(true);
            }}
            className="px-3 py-1.5 text-xs font-semibold text-emerald-950 bg-emerald-100/80 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition"
          >
            Lift Dome
          </button>
          <button
            onClick={() => {
              setActiveTab('drawer');
              setIsBoxOpen(true);
            }}
            className="px-3 py-1.5 text-xs font-semibold text-amber-950 bg-amber-100/80 hover:bg-amber-100 border border-amber-200 rounded-lg transition"
          >
            Pull Drawer
          </button>
          <button
            onClick={() => {
              setActiveTab('closed');
              setIsBoxOpen(false);
            }}
            className="px-3 py-1.5 text-xs font-semibold text-stone-500 bg-white border border-stone-200 rounded-lg transition hover:bg-stone-50"
          >
            Seal Box
          </button>
        </div>
      </div>
    );
  }

  // Fallback / Unknown interactive
  return (
    <div className="p-4 bg-stone-100 border border-stone-200 text-stone-500 text-xs text-center rounded-xl">
      <HelpCircle className="w-6 h-6 mx-auto text-stone-400 mb-2" />
      Interactive Inspection Module is being polished for this unique jewelry artifact.
    </div>
  );
};
