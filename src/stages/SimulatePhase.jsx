import React, { useState, useEffect } from 'react';
import { BgSymbols } from '../components/TopNav.jsx';
import { AUDIO_MAP } from '../audioMap.js';
import { narrate, cheer } from '../audio.js';

// 3 Real-World Animated Simulation Activities per Station (Grade 3/5 Friendly)
const STATION_ACTIVITIES = {
  1: [
    {
      id: 1,
      title: "Activity 1: Bicycle Tire Tread",
      desc: " Alex's bike wheel has radius r = 7 cm. Slide the bar to change size, then click Unroll to see the tread stretch flat!",
      radius: 7,
      targetC: 44,
      piVal: "22/7",
      unit: "cm",
      icon: "🚴",
      type: "wheel",
      hint: "Remember: Wrapping around a wheel 1 full turn equals its Circumference!"
    },
    {
      id: 2,
      title: "Activity 2: Juicy Watermelon Slice",
      desc: " Chef Mario wraps ribbon around a watermelon slice with radius r = 10 cm. Unroll the ribbon to measure its outer boundary!",
      radius: 10,
      targetC: 62.8,
      piVal: "3.14",
      unit: "cm",
      icon: "🍉",
      type: "watermelon",
      hint: "The ribbon wraps around the outside curved boundary of the watermelon!"
    },
    {
      id: 3,
      title: "Activity 3: Ferris Wheel Outer Rim",
      desc: " Engineers string cable around a giant Ferris wheel with radius r = 14 m. Unroll the cable along the ground!",
      radius: 14,
      targetC: 88,
      piVal: "22/7",
      unit: "m",
      icon: "🎡",
      type: "ferris",
      hint: "Big circles have big circumferences!"
    }
  ],
  2: [
    {
      id: 1,
      title: "Activity 1: Circular Flower Bed Fence",
      desc: " A garden flower bed has diameter d = 14 m. Choose Pi (22/7 or 3.14) to calculate how much fence is needed!",
      diameter: 14,
      useFraction: true,
      unit: "m",
      icon: "🌻",
      type: "flower",
      hint: "Formula: Circumference = Pi × Diameter"
    },
    {
      id: 2,
      title: "Activity 2: Wall Clock Gold Border",
      desc: " A clock maker needs gold trim around a clock with diameter d = 20 cm. Compute C = 3.14 × d!",
      diameter: 20,
      useFraction: false,
      unit: "cm",
      icon: "⏰",
      type: "clock",
      hint: "3.14 × 20 gives the exact border length around the clock face!"
    },
    {
      id: 3,
      title: "Activity 3: Running Track Circular Turn",
      desc: " Athletes run around a curved track with diameter d = 70 m. Calculate 1 full turn around the bend!",
      diameter: 70,
      useFraction: true,
      unit: "m",
      icon: "🏃",
      type: "track",
      hint: "(22/7) × 70 = 220 meters total running distance!"
    }
  ],
  3: [
    {
      id: 1,
      title: "Activity 1: Measuring a Tree Trunk",
      desc: " A forester wraps measuring tape around a tree (C = 44 cm, π = 22/7). Work backwards to find its diameter!",
      givenC: 44,
      piVal: "22/7",
      targetD: 14,
      ask: "diameter (d)",
      unit: "cm",
      icon: "🌳",
      type: "tree",
      hint: "Diameter = Circumference ÷ Pi = 44 ÷ (22/7) = 14 cm!"
    },
    {
      id: 2,
      title: "Activity 2: Swimming Pool Safety Rope",
      desc: " A pool guard measures safety rope (C = 62.8 m, π = 3.14). Work backwards to find the pool's radius!",
      givenC: 62.8,
      piVal: "3.14",
      targetD: 10,
      ask: "radius (r)",
      unit: "m",
      icon: "🏊",
      type: "pool",
      hint: "Diameter = 62.8 ÷ 3.14 = 20 m. So Radius (half of diameter) = 10 m!"
    },
    {
      id: 3,
      title: "Activity 3: Ancient Gold Coin",
      desc: " An archaeologist measures a coin's rim (C = 88 mm, π = 22/7). Work backwards to find its diameter!",
      givenC: 88,
      piVal: "22/7",
      targetD: 28,
      ask: "diameter (d)",
      unit: "mm",
      icon: "🪙",
      type: "coin",
      hint: "Diameter = 88 ÷ (22/7) = 28 mm!"
    }
  ]
};

export function SimulatePhase({ muted, onNext }) {
  const [station, setStation] = useState(1);
  const [actIdx, setActIdx] = useState(0);

  // Station 1 State
  const [customRadius, setCustomRadius] = useState(7);
  const [unrolled, setUnrolled] = useState(false);

  // Station 2 State
  const [customDiameter, setCustomDiameter] = useState(14);
  const [useFraction, setUseFraction] = useState(true);

  // Station 3 State
  const [reverseAnswer, setReverseAnswer] = useState('');
  const [reverseFeedback, setReverseFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const currentActivity = STATION_ACTIVITIES[station][actIdx];

  useEffect(() => {
    setUnrolled(false);
    setReverseAnswer('');
    setReverseFeedback(null);
    setShowHint(false);
    if (station === 1) setCustomRadius(currentActivity.radius);
    if (station === 2) setCustomDiameter(currentActivity.diameter);
    const key = `sim_${station}`;
    if (AUDIO_MAP[key]) narrate(AUDIO_MAP[key], !muted);
  }, [station, actIdx, muted]);

  const handleUnroll = () => {
    setUnrolled(true);
    cheer("Awesome! Ribbon unrolled flat along the ruler!");
  };

  const handleReverseCheck = () => {
    const num = parseFloat(reverseAnswer);
    if (num === currentActivity.targetD) {
      setReverseFeedback({
        success: true,
        text: `🎉 Amazing job! ${currentActivity.ask} = ${currentActivity.targetD} ${currentActivity.unit}!`
      });
      cheer("Awesome reverse engineering!");
    } else {
      setReverseFeedback({
        success: false,
        text: `Try again! Hint: ${currentActivity.ask} = ${currentActivity.targetD} ${currentActivity.unit}`
      });
    }
  };

  const nextActivity = () => {
    if (actIdx < 2) {
      setActIdx(i => i + 1);
    } else if (station < 3) {
      setStation(s => s + 1);
      setActIdx(0);
    } else {
      onNext();
    }
  };

  const prevActivity = () => {
    if (actIdx > 0) {
      setActIdx(i => i - 1);
    } else if (station > 1) {
      setStation(s => s - 1);
      setActIdx(2);
    }
  };

  const computedC1 = currentActivity.piVal === "22/7"
    ? Math.round((22 / 7) * 2 * customRadius)
    : Number((2 * 3.14 * customRadius).toFixed(2));

  const computedC2 = useFraction
    ? Math.round((22 / 7) * customDiameter)
    : Number((3.14 * customDiameter).toFixed(2));

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-3 sm:p-5 relative overflow-hidden select-none z-10">
      <BgSymbols />

      {/* Main Simulation Stations Glass Card Container */}
      <div className="w-full max-w-6xl max-h-[94vh] bg-[#160b36]/95 border-2 border-purple-400/40 rounded-3xl p-5 sm:p-7 shadow-2xl backdrop-blur-md flex flex-col items-center fade-in-up z-20 my-auto overflow-hidden">
        {/* Cyan Accent Bar */}
        <div className="w-24 h-2 bg-cyan-400 rounded-full mb-2.5 shadow-[0_0_18px_rgba(56,189,248,0.85)] shrink-0" />

        {/* Card Header Title */}
        <h2 className="font-display font-900 text-2xl sm:text-3xl text-white flex items-center gap-3 mb-3.5 shrink-0">
          <span className="text-3xl sm:text-4xl">🧪</span>
          <span>Simulation Stations</span>
        </h2>

        {/* 2-Column Grid matching Screenshot */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-7 w-full items-stretch flex-1 min-h-0 overflow-hidden">
          {/* Left Column: Station Sidebar Tabs */}
          <div className="md:col-span-4 flex flex-col justify-between gap-3 shrink-0">
            <div className="flex flex-col gap-3.5">
              {/* Station 1 Card Tab */}
              <button
                onClick={() => {
                  setStation(1);
                  setActIdx(0);
                }}
                className={`p-4 sm:p-5 rounded-2xl border-2 flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${
                  station === 1
                    ? 'border-cyan-400 bg-[#1e2852] text-white shadow-[0_0_22px_rgba(56,189,248,0.4)] scale-[1.02]'
                    : 'border-purple-500/25 bg-[#13082b]/80 text-slate-300 hover:border-cyan-400/50'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl font-bold shrink-0 ${
                    station === 1 ? 'bg-cyan-500/30 text-cyan-300' : 'bg-white/10 text-white'
                  }`}>
                    🎗️
                  </div>
                  <div>
                    <p className="font-display font-900 text-base sm:text-lg leading-tight">Station 1: String Wrap</p>
                    <p className="text-xs font-extrabold text-slate-300 mt-0.5">Unroll string along ruler</p>
                  </div>
                </div>
                <span className="text-base">🔓</span>
              </button>

              {/* Station 2 Card Tab */}
              <button
                onClick={() => {
                  setStation(2);
                  setActIdx(0);
                }}
                className={`p-4 sm:p-5 rounded-2xl border-2 flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${
                  station === 2
                    ? 'border-cyan-400 bg-[#1e2852] text-white shadow-[0_0_22px_rgba(56,189,248,0.4)] scale-[1.02]'
                    : 'border-purple-500/25 bg-[#13082b]/80 text-slate-300 hover:border-cyan-400/50'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl font-bold shrink-0 ${
                    station === 2 ? 'bg-cyan-500/30 text-cyan-300' : 'bg-white/10 text-white'
                  }`}>
                    📐
                  </div>
                  <div>
                    <p className="font-display font-900 text-base sm:text-lg leading-tight">Station 2: Formula Lab</p>
                    <p className="text-xs font-extrabold text-slate-300 mt-0.5">Test C = πd and C = 2πr</p>
                  </div>
                </div>
                <span className="text-base">🔓</span>
              </button>

              {/* Station 3 Card Tab */}
              <button
                onClick={() => {
                  setStation(3);
                  setActIdx(0);
                }}
                className={`p-4 sm:p-5 rounded-2xl border-2 flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${
                  station === 3
                    ? 'border-cyan-400 bg-[#1e2852] text-white shadow-[0_0_22px_rgba(56,189,248,0.4)] scale-[1.02]'
                    : 'border-purple-500/25 bg-[#13082b]/80 text-slate-300 hover:border-cyan-400/50'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl font-bold shrink-0 ${
                    station === 3 ? 'bg-cyan-500/30 text-cyan-300' : 'bg-white/10 text-white'
                  }`}>
                    🧩
                  </div>
                  <div>
                    <p className="font-display font-900 text-base sm:text-lg leading-tight">Station 3: Inverse Solver</p>
                    <p className="text-xs font-extrabold text-slate-300 mt-0.5">Find r or d from C</p>
                  </div>
                </div>
                <span className="text-base">🔓</span>
              </button>
            </div>

            {/* Bottom Left CTA Button */}
            <button
              onClick={onNext}
              className="btn-gold font-display font-900 text-base sm:text-lg py-4 px-6 shadow-[0_0_25px_rgba(250,204,21,0.65)] hover:scale-105 transition mt-2 w-full flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <span>Go to Practice Phase!</span>
              <span>→</span>
            </button>
          </div>

          {/* Right Column: Interactive Real-World Simulation Box */}
          <div className="md:col-span-8 bg-[#13092e]/95 border-2 border-purple-400/35 rounded-3xl p-5 sm:p-6 flex flex-col justify-between shadow-inner flex-1 min-h-0 overflow-hidden">
            <div className="flex flex-col flex-1 min-h-0 justify-between">
              {/* Header Row */}
              <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-3 shrink-0">
                <h3 className="font-display font-900 text-2xl sm:text-3xl text-cyan-300 flex items-center gap-3">
                  <span className="text-3xl sm:text-4xl">{currentActivity.icon}</span>
                  <span>{currentActivity.title}</span>
                </h3>
                <span className="font-display font-900 text-xs sm:text-sm text-slate-200 bg-white/10 px-4 py-1 rounded-full border border-white/15">
                  Activity {actIdx + 1} of 3
                </span>
              </div>

              {/* Activity Description */}
              <p className="text-slate-100 text-base sm:text-lg leading-relaxed font-extrabold mb-3 shrink-0">
                {currentActivity.desc}
              </p>

              {/* STATION 1: STRING WRAP ANIMATED SIMULATION */}
              {station === 1 && (
                <div className="flex flex-col items-center gap-4 bg-[#1e1342]/95 border-2 border-cyan-400/40 rounded-2xl p-4 sm:p-5 shadow-xl flex-1 min-h-0 justify-between">
                  {/* Slider Control for Interactive Radius */}
                  <div className="flex items-center gap-4 bg-[#14082c] px-4 py-2 rounded-xl border border-cyan-400/30 w-full justify-center shrink-0">
                    <span className="text-xs sm:text-sm font-extrabold text-slate-200">Radius:</span>
                    <input
                      type="range"
                      min="2"
                      max="16"
                      value={customRadius}
                      onChange={e => {
                        setCustomRadius(Number(e.target.value));
                        setUnrolled(false);
                      }}
                      className="w-48 accent-cyan-400 cursor-pointer"
                    />
                    <span className="text-xs sm:text-sm font-black text-amber-300 bg-amber-400/10 px-3 py-1 rounded-lg border border-amber-400/30">
                      r = {customRadius} {currentActivity.unit}
                    </span>
                  </div>

                  {/* Interactive Visual Graphic per Activity */}
                  <div className="flex items-center justify-center gap-7 w-full flex-1 min-h-0">
                    {/* Activity 1: Realistic Bicycle Tire */}
                    {currentActivity.type === 'wheel' && (
                      <svg width="185" height="185" viewBox="0 0 180 180" className="drop-shadow-[0_0_24px_rgba(56,189,248,0.65)] shrink-0">
                        {/* Black Rubber Tire with Tread Grooves */}
                        <circle cx="90" cy="90" r={Math.min(76, customRadius * 5.8)} fill="#1e293b" stroke="#0f172a" strokeWidth="10" />
                        <circle cx="90" cy="90" r={Math.min(71, customRadius * 5.3)} fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="6 6" />
                        {/* Silver Metallic Rim */}
                        <circle cx="90" cy="90" r={Math.min(64, customRadius * 4.7)} fill="#f1f5f9" stroke="#94a3b8" strokeWidth="4" />
                        <circle cx="90" cy="90" r={Math.min(56, customRadius * 4.1)} fill="#0f172a" />
                        
                        {/* 12 Chrome Spokes */}
                        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle, i) => {
                          const rad = (angle * Math.PI) / 180;
                          const rOuter = Math.min(56, customRadius * 4.1);
                          return <line key={i} x1="90" y1="90" x2={90 + rOuter * Math.cos(rad)} y2={90 + rOuter * Math.sin(rad)} stroke="#cbd5e1" strokeWidth="1.5" />;
                        })}
                        
                        {/* Central Hub & Orange Reflector Badge */}
                        <circle cx="90" cy="90" r="12" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
                        <circle cx="90" cy="90" r="4" fill="#ffffff" />
                        
                        {/* Radius Line */}
                        <line x1="90" y1="90" x2={90 + Math.min(71, customRadius * 5.3)} y2="90" stroke="#facc15" strokeWidth="3" />
                        <text x="125" y="82" fill="#facc15" fontSize="13" fontWeight="900" textAnchor="middle">r = {customRadius} cm</text>
                      </svg>
                    )}

                    {/* Activity 2: Watermelon Slice */}
                    {currentActivity.type === 'watermelon' && (
                      <svg width="185" height="185" viewBox="0 0 180 180" className="drop-shadow-[0_0_24px_rgba(239,68,68,0.65)] shrink-0">
                        {/* Outer Dark Green Rind */}
                        <circle cx="90" cy="90" r={Math.min(76, customRadius * 5.8)} fill="#15803d" stroke="#facc15" strokeWidth="4" />
                        {/* Inner Light Rind Layer */}
                        <circle cx="90" cy="90" r={Math.min(70, customRadius * 5.3)} fill="#bbf7d0" />
                        {/* Red Juicy Watermelon Flesh */}
                        <circle cx="90" cy="90" r={Math.min(64, customRadius * 4.8)} fill="#dc2626" />
                        
                        {/* Watermelon Seeds dynamically scaling & adjusting with Watermelon Size */}
                        {(() => {
                          const rFlesh = Math.min(64, customRadius * 4.8);
                          const seedAngles = [0, 45, 90, 135, 180, 225, 270, 315];
                          const seedDistances = [rFlesh * 0.45, rFlesh * 0.72];
                          const seeds = [];
                          seedDistances.forEach((dist, dIdx) => {
                            seedAngles.forEach((angle, aIdx) => {
                              if ((dIdx + aIdx) % 2 === 0) {
                                const rad = (angle * Math.PI) / 180;
                                const sx = 90 + dist * Math.cos(rad);
                                const sy = 90 + dist * Math.sin(rad);
                                const rxVal = Math.max(2, rFlesh * 0.05);
                                const ryVal = Math.max(3.5, rFlesh * 0.08);
                                seeds.push(
                                  <ellipse
                                    key={`${dIdx}-${aIdx}`}
                                    cx={sx}
                                    cy={sy}
                                    rx={rxVal}
                                    ry={ryVal}
                                    fill="#09090b"
                                    stroke="#18181b"
                                    strokeWidth="0.5"
                                    transform={`rotate(${angle + 30}, ${sx}, ${sy})`}
                                  />
                                );
                              }
                            });
                          });
                          return seeds;
                        })()}

                        {/* White Radius Line */}
                        <line x1="90" y1="90" x2={90 + Math.min(64, customRadius * 4.8)} y2="90" stroke="#ffffff" strokeWidth="3" strokeDasharray="3 3" />
                        <circle cx="90" cy="90" r="5" fill="#ffffff" />
                        <text x="125" y="82" fill="#ffffff" fontSize="14" fontWeight="900" textAnchor="middle">r = {customRadius} cm</text>
                      </svg>
                    )}

                    {/* Activity 3: Realistic Ferris Wheel */}
                    {currentActivity.type === 'ferris' && (
                      <svg width="185" height="185" viewBox="0 0 180 180" className="drop-shadow-[0_0_24px_rgba(168,85,247,0.65)] shrink-0">
                        {/* Ground & Support Tower Base */}
                        <polygon points="90,90 55,172 125,172" fill="#1e1b4b" stroke="#4338ca" strokeWidth="2.5" />
                        
                        {/* Steel Outer & Inner Rings */}
                        <circle cx="90" cy="90" r={Math.min(76, customRadius * 5.3)} fill="none" stroke="#a855f7" strokeWidth="7" />
                        <circle cx="90" cy="90" r={Math.min(62, customRadius * 4.3)} fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="4 4" />
                        
                        {/* Structural Steel Spokes */}
                        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
                          const rad = (angle * Math.PI) / 180;
                          const rOuter = Math.min(76, customRadius * 5.3);
                          return <line key={i} x1="90" y1="90" x2={90 + rOuter * Math.cos(rad)} y2={90 + rOuter * Math.sin(rad)} stroke="#c084fc" strokeWidth="2" />;
                        })}
                        
                        {/* Colorful Passenger Cabins (Red, Gold, Cyan, Purple) */}
                        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
                          const rad = (angle * Math.PI) / 180;
                          const rOuter = Math.min(76, customRadius * 5.3);
                          const cx = 90 + rOuter * Math.cos(rad);
                          const cy = 90 + rOuter * Math.sin(rad);
                          const colors = ["#ef4444", "#facc15", "#38bdf8", "#a855f7"];
                          return (
                            <g key={i}>
                              <circle cx={cx} cy={cy} r="8" fill={colors[i % 4]} stroke="#ffffff" strokeWidth="1.5" />
                              <circle cx={cx} cy={cy - 1} r="3" fill="#ffffff" opacity="0.8" />
                            </g>
                          );
                        })}
                        
                        {/* Central Axle Hub */}
                        <circle cx="90" cy="90" r="10" fill="#facc15" stroke="#b45309" strokeWidth="2" />
                        
                        {/* Radius Line */}
                        <line x1="90" y1="90" x2={90 + Math.min(76, customRadius * 5.3)} y2="90" stroke="#facc15" strokeWidth="3" />
                        <text x="125" y="82" fill="#facc15" fontSize="13" fontWeight="900" textAnchor="middle">r = {customRadius} m</text>
                      </svg>
                    )}

                    <div className="flex flex-col gap-2.5 text-left text-base sm:text-lg font-extrabold text-slate-100 shrink-0">
                      <p>• Radius (r) = <span className="text-amber-300 font-900">{customRadius} {currentActivity.unit}</span></p>
                      <p>• Diameter (d) = <span className="text-amber-300 font-900">{customRadius * 2} {currentActivity.unit}</span></p>
                      <p>• Pi (π) = <span className="text-cyan-300 font-900">{currentActivity.piVal}</span></p>
                    </div>
                  </div>

                  {unrolled ? (
                    <div className="w-full bg-cyan-950/90 border-2 border-cyan-400/60 p-4 rounded-2xl flex flex-col items-center fade-in-up shadow-xl shrink-0">
                      <span className="text-xs text-cyan-300 font-900 mb-1.5 uppercase tracking-wider">Unrolled Outer Boundary Ribbon:</span>
                      <div className="w-full h-10 sm:h-11 bg-gradient-to-r from-amber-400 to-yellow-300 rounded-full flex items-center justify-center font-display font-900 text-slate-950 text-base sm:text-lg shadow-lg">
                        Circumference C = 2 × π × {customRadius} = {computedC1} {currentActivity.unit}
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={handleUnroll}
                      className="btn-gold text-sm sm:text-base font-900 px-8 py-3 shadow-lg hover:scale-105 transition cursor-pointer shrink-0"
                    >
                      🎗️ Run Simulation & Unroll Ribbon
                    </button>
                  )}
                </div>
              )}

              {/* STATION 2: FORMULA LAB ANIMATED SIMULATION */}
              {station === 2 && (
                <div className="flex flex-col items-center gap-4 bg-[#1e1342]/95 border-2 border-cyan-400/40 rounded-2xl p-4 sm:p-5 shadow-xl flex-1 min-h-0 justify-between">
                  {/* Diameter Options */}
                  <div className="flex items-center gap-3 bg-[#14082c] px-4 py-2 rounded-xl border border-cyan-400/30 w-full justify-center shrink-0">
                    <span className="text-xs sm:text-sm font-extrabold text-slate-200">Diameter (d):</span>
                    {[7, 14, 20, 28, 70].map(val => (
                      <button
                        key={val}
                        onClick={() => setCustomDiameter(val)}
                        className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black transition cursor-pointer ${
                          customDiameter === val ? 'bg-amber-400 text-slate-950 font-900 scale-105 shadow-md' : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        {val} {currentActivity.unit}
                      </button>
                    ))}
                  </div>

                  {/* Real World Graphics */}
                  <div className="flex items-center justify-center gap-7 w-full flex-1 min-h-0">
                    {/* Activity 1: Realistic Flower Bed */}
                    {currentActivity.type === 'flower' && (
                      <svg width="185" height="185" viewBox="0 0 180 180" className="drop-shadow-[0_0_24px_rgba(34,197,94,0.65)] shrink-0">
                        {/* Cobblestone / Wooden Fence Border */}
                        <circle cx="90" cy="90" r="78" fill="#78350f" stroke="#f59e0b" strokeWidth="8" strokeDasharray="10 4" />
                        {/* Rich Brown Soil */}
                        <circle cx="90" cy="90" r="70" fill="#451a03" stroke="#15803d" strokeWidth="4" />
                        <circle cx="90" cy="90" r="62" fill="#166534" opacity="0.4" />
                        
                        {/* Real Blooming Flowers inside soil */}
                        {[
                          { cx: 70, cy: 70, color: "#f43f5e" },
                          { cx: 110, cy: 70, color: "#facc15" },
                          { cx: 70, cy: 110, color: "#38bdf8" },
                          { cx: 110, cy: 110, color: "#c084fc" },
                          { cx: 90, cy: 60, color: "#fb923c" },
                          { cx: 90, cy: 120, color: "#ec4899" }
                        ].map((f, idx) => (
                          <g key={idx}>
                            {/* Flower Petals */}
                            <circle cx={f.cx - 5} cy={f.cy} r="4" fill={f.color} />
                            <circle cx={f.cx + 5} cy={f.cy} r="4" fill={f.color} />
                            <circle cx={f.cx} cy={f.cy - 5} r="4" fill={f.color} />
                            <circle cx={f.cx} cy={f.cy + 5} r="4" fill={f.color} />
                            {/* Center Yellow Pollen */}
                            <circle cx={f.cx} cy={f.cy} r="3.5" fill="#facc15" stroke="#78350f" strokeWidth="1" />
                          </g>
                        ))}
                        
                        {/* Diameter Line across flower bed */}
                        <line x1="20" y1="90" x2="160" y2="90" stroke="#facc15" strokeWidth="3" strokeDasharray="4 4" />
                        <rect x="52" y="100" width="76" height="22" rx="11" fill="#09090b" opacity="0.85" stroke="#facc15" strokeWidth="1.5" />
                        <text x="90" y="115" fill="#facc15" fontSize="12" fontWeight="900" textAnchor="middle">d = {customDiameter} m</text>
                      </svg>
                    )}

                    {/* Activity 2: Wall Clock */}
                    {currentActivity.type === 'clock' && (
                      <svg width="185" height="185" viewBox="0 0 180 180" className="drop-shadow-[0_0_24px_rgba(245,158,11,0.65)] shrink-0">
                        {/* Outer Metallic Gold / Wooden Rim */}
                        <circle cx="90" cy="90" r="82" fill="#78350f" stroke="#f59e0b" strokeWidth="8" />
                        <circle cx="90" cy="90" r="74" fill="#fef3c7" stroke="#b45309" strokeWidth="3" />
                        {/* Real White Dial Face */}
                        <circle cx="90" cy="90" r="68" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
                        
                        {/* 12 Hour Tick Marks */}
                        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle, i) => {
                          const rad = (angle * Math.PI) / 180;
                          const x1 = 90 + 58 * Math.sin(rad);
                          const y1 = 90 - 58 * Math.cos(rad);
                          const x2 = 90 + 66 * Math.sin(rad);
                          const y2 = 90 - 66 * Math.cos(rad);
                          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1e293b" strokeWidth={i % 3 === 0 ? "3" : "1.5"} />;
                        })}

                        {/* Hour Numbers (12, 3, 6, 9) */}
                        <text x="90" y="38" fill="#0f172a" fontSize="13" fontWeight="900" textAnchor="middle">12</text>
                        <text x="148" y="94" fill="#0f172a" fontSize="13" fontWeight="900" textAnchor="middle">3</text>
                        <text x="90" y="152" fill="#0f172a" fontSize="13" fontWeight="900" textAnchor="middle">6</text>
                        <text x="32" y="94" fill="#0f172a" fontSize="13" fontWeight="900" textAnchor="middle">9</text>

                        {/* Hands */}
                        {/* Hour Hand (pointing at 10) */}
                        <line x1="90" y1="90" x2="62" y2="60" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
                        {/* Minute Hand (pointing at 2) */}
                        <line x1="90" y1="90" x2="125" y2="60" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
                        {/* Second Hand (Red) */}
                        <line x1="90" y1="90" x2="115" y2="125" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" />
                        
                        {/* Center Cap Pin */}
                        <circle cx="90" cy="90" r="5" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />

                        {/* Diameter Indicator Line across center */}
                        <line x1="22" y1="90" x2="158" y2="90" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="4 4" />
                        <rect x="52" y="102" width="76" height="20" rx="10" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1.5" />
                        <text x="90" y="116" fill="#f0f9ff" fontSize="11" fontWeight="900" textAnchor="middle">d = {customDiameter} cm</text>
                      </svg>
                    )}

                    {/* Activity 3: Realistic Running Track */}
                    {currentActivity.type === 'track' && (
                      <svg width="185" height="185" viewBox="0 0 180 180" className="drop-shadow-[0_0_24px_rgba(225,29,72,0.65)] shrink-0">
                        {/* Terracotta Red Track Surface */}
                        <circle cx="90" cy="90" r="80" fill="#991b1b" stroke="#7f1d1d" strokeWidth="6" />
                        
                        {/* White Lane Marking Lines (Lane 1, Lane 2, Lane 3) */}
                        <circle cx="90" cy="90" r="70" fill="none" stroke="#ffffff" strokeWidth="1.5" />
                        <circle cx="90" cy="90" r="60" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="5 5" />
                        <circle cx="90" cy="90" r="50" fill="none" stroke="#ffffff" strokeWidth="1.5" />
                        
                        {/* Green Infield Grass */}
                        <circle cx="90" cy="90" r="42" fill="#15803d" stroke="#166534" strokeWidth="2" />
                        <text x="90" y="78" fill="#ffffff" fontSize="22" textAnchor="middle">🏃</text>
                        
                        {/* Diameter Line across running bend */}
                        <line x1="20" y1="90" x2="160" y2="90" stroke="#facc15" strokeWidth="3" strokeDasharray="4 4" />
                        <rect x="52" y="102" width="76" height="22" rx="11" fill="#09090b" opacity="0.85" stroke="#facc15" strokeWidth="1.5" />
                        <text x="90" y="117" fill="#facc15" fontSize="12" fontWeight="900" textAnchor="middle">d = {customDiameter} m</text>
                      </svg>
                    )}

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs sm:text-sm font-extrabold text-slate-200">Pi:</span>
                      <button
                        onClick={() => setUseFraction(true)}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-900 transition cursor-pointer ${
                          useFraction ? 'bg-cyan-400 text-slate-950 shadow-md scale-105' : 'bg-white/10 text-white'
                        }`}
                      >
                        22/7
                      </button>
                      <button
                        onClick={() => setUseFraction(false)}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-900 transition cursor-pointer ${
                          !useFraction ? 'bg-cyan-400 text-slate-950 shadow-md scale-105' : 'bg-white/10 text-white'
                        }`}
                      >
                        3.14
                      </button>
                    </div>
                  </div>

                  <div className="w-full bg-[#14082c]/90 border-2 border-amber-400/40 p-4 rounded-2xl text-left font-mono text-sm sm:text-base text-slate-100 flex flex-col gap-2 shadow-inner shrink-0">
                    <p className="text-amber-300 font-sans font-900 text-sm sm:text-base">Step-by-Step Math Helper:</p>
                    <p>1. Diameter (d) = <span className="text-cyan-300 font-bold">{customDiameter} {currentActivity.unit}</span></p>
                    <p>2. Formula: Circumference = Pi × Diameter</p>
                    <div className="bg-amber-400/20 border-2 border-amber-400/60 p-3.5 rounded-xl text-amber-300 font-900 text-base sm:text-xl text-center shadow-lg">
                      C = {useFraction ? `(22/7) × ${customDiameter}` : `3.14 × ${customDiameter}`} = {computedC2} {currentActivity.unit}
                    </div>
                  </div>
                </div>
              )}

              {/* STATION 3: INVERSE SOLVER ANIMATED SIMULATION */}
              {station === 3 && (
                <div className="flex flex-col items-center gap-4 bg-[#1e1342]/95 border-2 border-cyan-400/40 rounded-2xl p-4 sm:p-5 shadow-xl flex-1 min-h-0 justify-between">
                  {/* Real World Visual Graphics */}
                  <div className="flex items-center justify-center gap-7 w-full flex-1 min-h-0">
                    {/* Activity 1: Measuring Tree Trunk */}
                    {currentActivity.type === 'tree' && (
                      <svg width="185" height="185" viewBox="0 0 180 180" className="drop-shadow-[0_0_24px_rgba(217,119,6,0.65)] shrink-0">
                        {/* Outer Rough Bark */}
                        <circle cx="90" cy="90" r="78" fill="#451a03" stroke="#292524" strokeWidth="8" strokeDasharray="8 3" />
                        {/* Inner Wood Rings */}
                        <circle cx="90" cy="90" r="70" fill="#78350f" stroke="#a16207" strokeWidth="3" />
                        <circle cx="90" cy="90" r="54" fill="#92400e" stroke="#ca8a04" strokeWidth="2" />
                        <circle cx="90" cy="90" r="38" fill="#b45309" stroke="#f59e0b" strokeWidth="1.5" />
                        <circle cx="90" cy="90" r="22" fill="#d97706" stroke="#fef08a" strokeWidth="1" />
                        <circle cx="90" cy="90" r="8" fill="#fef08a" />
                        
                        {/* Yellow Measuring Tape Wrapped Around Circumference */}
                        <circle cx="90" cy="90" r="74" fill="none" stroke="#facc15" strokeWidth="4" strokeDasharray="6 4" />
                        
                        {/* Diameter Line */}
                        <line x1="20" y1="90" x2="160" y2="90" stroke="#ffffff" strokeWidth="3" strokeDasharray="4 4" />
                        <rect x="42" y="100" width="96" height="22" rx="11" fill="#09090b" opacity="0.85" stroke="#facc15" strokeWidth="1.5" />
                        <text x="90" y="115" fill="#facc15" fontSize="12" fontWeight="900" textAnchor="middle">C = {currentActivity.givenC} {currentActivity.unit}</text>
                      </svg>
                    )}

                    {/* Activity 2: Swimming Pool Safety Rope */}
                    {currentActivity.type === 'pool' && (
                      <svg width="185" height="185" viewBox="0 0 180 180" className="drop-shadow-[0_0_24px_rgba(14,165,233,0.65)] shrink-0">
                        {/* Tiled Pool Deck */}
                        <circle cx="90" cy="90" r="80" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="6" strokeDasharray="12 4" />
                        {/* Shimmering Blue Pool Water */}
                        <circle cx="90" cy="90" r="72" fill="#0284c7" stroke="#38bdf8" strokeWidth="4" />
                        <circle cx="90" cy="90" r="56" fill="#0369a1" opacity="0.7" />
                        
                        {/* Floating Perimeter Safety Rope with Red/White Buoys */}
                        <circle cx="90" cy="90" r="68" fill="none" stroke="#ffffff" strokeWidth="2.5" />
                        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle, i) => {
                          const rad = (angle * Math.PI) / 180;
                          const cx = 90 + 68 * Math.cos(rad);
                          const cy = 90 + 68 * Math.sin(rad);
                          return <circle key={i} cx={cx} cy={cy} r="4" fill={i % 2 === 0 ? "#ef4444" : "#ffffff"} stroke="#0f172a" strokeWidth="0.8" />;
                        })}
                        
                        {/* Swimmer Avatar in Center */}
                        <text x="90" y="96" fill="#ffffff" fontSize="24" textAnchor="middle">🏊</text>
                        
                        {/* Radius / Circumference Indicator */}
                        <line x1="90" y1="90" x2="158" y2="90" stroke="#facc15" strokeWidth="3" />
                        <rect x="42" y="104" width="96" height="22" rx="11" fill="#09090b" opacity="0.85" stroke="#38bdf8" strokeWidth="1.5" />
                        <text x="90" y="119" fill="#38bdf8" fontSize="12" fontWeight="900" textAnchor="middle">C = {currentActivity.givenC} {currentActivity.unit}</text>
                      </svg>
                    )}

                    {/* Activity 3: Ancient Gold Coin */}
                    {currentActivity.type === 'coin' && (
                      <svg width="185" height="185" viewBox="0 0 180 180" className="drop-shadow-[0_0_24px_rgba(245,158,11,0.65)] shrink-0">
                        {/* Milled Ridge Outer Coin Edge */}
                        <circle cx="90" cy="90" r="80" fill="#b45309" stroke="#f59e0b" strokeWidth="8" strokeDasharray="6 3" />
                        {/* Metallic Gold Body */}
                        <circle cx="90" cy="90" r="72" fill="#f59e0b" stroke="#78350f" strokeWidth="3" />
                        <circle cx="90" cy="90" r="62" fill="#fef08a" stroke="#d97706" strokeWidth="2" />
                        
                        {/* Embossed Royal Crown & Laurel Wreath */}
                        <text x="90" y="84" fill="#78350f" fontSize="32" textAnchor="middle">👑</text>
                        <path d="M 50 90 A 40 40 0 0 0 130 90" fill="none" stroke="#b45309" strokeWidth="3" strokeDasharray="4 4" />
                        
                        {/* Diameter Line */}
                        <line x1="28" y1="90" x2="152" y2="90" stroke="#78350f" strokeWidth="3" strokeDasharray="4 4" />
                        <rect x="42" y="104" width="96" height="22" rx="11" fill="#09090b" opacity="0.85" stroke="#facc15" strokeWidth="1.5" />
                        <text x="90" y="119" fill="#facc15" fontSize="12" fontWeight="900" textAnchor="middle">C = {currentActivity.givenC} {currentActivity.unit}</text>
                      </svg>
                    )}

                    <div className="text-left text-sm sm:text-base font-extrabold text-slate-100 flex flex-col gap-2 shrink-0">
                      <p>• Circumference (C) = <span className="text-amber-300 font-900">{currentActivity.givenC} {currentActivity.unit}</span></p>
                      <p>• Pi (π) = <span className="text-cyan-300 font-900">{currentActivity.piVal}</span></p>
                      <p>• Solve for: <span className="text-white font-900">{currentActivity.ask}</span></p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 w-full justify-center shrink-0">
                    <input
                      type="number"
                      placeholder={`Enter ${currentActivity.ask}`}
                      value={reverseAnswer}
                      onChange={e => setReverseAnswer(e.target.value)}
                      className="bg-[#14082c] border-2 border-cyan-400/70 rounded-xl px-5 py-3 text-white font-display font-900 text-base sm:text-lg text-center outline-none focus:border-amber-400 w-56 shadow-inner"
                    />
                    <button
                      onClick={handleReverseCheck}
                      className="btn-gold text-sm sm:text-base font-900 px-7 py-3 shadow-lg hover:scale-105 transition cursor-pointer"
                    >
                      Check Answer ✨
                    </button>
                    <button
                      onClick={() => setShowHint(h => !h)}
                      className="bg-purple-900/80 hover:bg-purple-800 border border-purple-400/50 text-purple-200 font-display font-900 text-xs sm:text-sm px-4 py-3 rounded-xl transition cursor-pointer"
                    >
                      💡 Hint
                    </button>
                  </div>

                  {showHint && (
                    <div className="p-3.5 bg-amber-950/90 border border-amber-400/50 text-amber-200 rounded-xl text-xs sm:text-sm font-bold w-full text-center fade-in-up shrink-0">
                      💡 {currentActivity.hint}
                    </div>
                  )}

                  {reverseFeedback && (
                    <div className={`p-4 rounded-2xl text-sm sm:text-base font-900 w-full text-center shadow-xl shrink-0 ${
                      reverseFeedback.success ? 'bg-emerald-950/90 text-emerald-300 border-2 border-emerald-400/60' : 'bg-rose-950/90 text-rose-300 border-2 border-rose-400/60'
                    }`}>
                      {reverseFeedback.text}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Activity Step Buttons */}
            <div className="flex items-center justify-between border-t border-white/15 pt-4 mt-3 shrink-0">
              <button
                onClick={prevActivity}
                disabled={station === 1 && actIdx === 0}
                className="bg-[#1c0d3a]/90 hover:bg-[#2c1859] border-2 border-white/25 text-white font-display font-900 text-sm sm:text-base px-6 py-2.5 rounded-full cursor-pointer transition disabled:opacity-30 disabled:cursor-not-allowed shadow-md"
              >
                ← Previous Activity
              </button>

              <button
                onClick={nextActivity}
                className="btn-gold text-sm sm:text-base font-900 px-8 py-2.5 rounded-full flex items-center gap-2 shadow-lg hover:scale-105 transition cursor-pointer"
              >
                <span>{station === 3 && actIdx === 2 ? 'Go to Practice Phase' : 'Next Activity'}</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
