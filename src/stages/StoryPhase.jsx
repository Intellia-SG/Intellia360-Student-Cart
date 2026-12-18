import React, { useState, useEffect } from 'react';
import { BgSymbols } from '../components/TopNav.jsx';
import { AUDIO_MAP } from '../audioMap.js';
import { narrate, stopNarration } from '../audio.js';

const STORY_SLIDES = [
  {
    id: 1,
    title: "The Magic of Everyday Circles",
    audioKey: "story_1",
    image: "/assets/images/slide1.png",
    body: "Look around! Wheels, clocks, coins, and plates are all circles. But unlike squares or triangles with straight sides, how do we measure the distance all the way around a curved circle?",
    quote: "Circles are everywhere in science, engineering, and nature!",
    bubble: "Let's uncover the secrets hidden inside every circle!"
  },
  {
    id: 2,
    title: "Radius & Diameter: Two Key Measurements",
    audioKey: "story_2",
    image: "/assets/images/slide2.png",
    body: "Every circle has two key measurements. The radius (r) is the distance from the center point to the outer edge. The diameter (d) stretches straight across the circle through the center.",
    quote: "Key Rule: Diameter is always TWICE the radius (d = 2r).",
    bubble: "Remember: radius goes halfway, diameter goes all the way across!"
  },
  {
    id: 3,
    title: "What is Circumference?",
    audioKey: "story_3",
    image: "/assets/images/slide3.png",
    body: "The distance around the outside edge of a circle is called its circumference. If you wrapped a string tightly around a circle and unrolled it flat along a ruler, that total length is the circumference!",
    quote: "Circumference (C) = Perimeter of a circle.",
    bubble: "Imagine unrolling a wheel's outer rubber tire into a straight line!"
  },
  {
    id: 4,
    title: "The Magic Constant: Pi (π)",
    audioKey: "story_4",
    image: "/assets/images/slide4.png",
    body: "Thousands of years ago, mathematicians made an amazing discovery! For EVERY circle in the universe, dividing its circumference by its diameter gives the exact same magic number: Pi (π).",
    quote: "Pi (π) ≈ 3.14  or  22/7",
    bubble: "Whether it's a tiny coin or a giant planet, Circumference ÷ Diameter = π!"
  },
  {
    id: 5,
    title: "Master Formula #1: C = πd",
    audioKey: "story_5",
    image: "/assets/images/slide5.png",
    body: "Because Pi equals Circumference divided by Diameter (π = C / d), we multiply both sides by d to get our first master formula!",
    quote: "Circumference = Pi × Diameter   (C = πd)",
    bubble: "If you know the diameter, just multiply it by 3.14 or 22/7!"
  },
  {
    id: 6,
    title: "Master Formula #2: C = 2πr",
    audioKey: "story_6",
    image: "/assets/images/slide6.png",
    body: "Since diameter is twice the radius (d = 2r), we can replace d with 2r to get our second master formula!",
    quote: "Circumference = 2 × Pi × Radius   (C = 2πr)",
    bubble: "If you know the radius, double it first, then multiply by Pi!"
  },
  {
    id: 7,
    title: "Real World Magic: Wheels in Motion",
    audioKey: "story_7",
    image: "/assets/images/slide7.png",
    body: "Alex rides a bicycle with a wheel diameter of 70 cm. One full spin travels C = 22/7 × 70 = 220 cm. Knowing circumference helps engineers design speedometers, gears, and tracks!",
    quote: "1 Full Wheel Rotation = 1 Full Circumference Distance",
    bubble: "Spinning wheels convert circular distance into straight distance!"
  },
  {
    id: 8,
    title: "Step Into the Simulation Lab!",
    audioKey: "story_8",
    image: "/assets/images/slide8.png",
    body: "Awesome job! You've learned how radius, diameter, Pi, and circumference work together. Now step into the lab to wrap strings, test formulas, and solve reverse engineer puzzles!",
    quote: "Ready to test your hands-on circle skills?",
    bubble: "Click below to enter the interactive lab!"
  }
];

export function StoryPhase({ muted, onDone, onSlideChange }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const slide = STORY_SLIDES[slideIdx];

  useEffect(() => {
    if (onSlideChange) {
      onSlideChange(slideIdx + 1, STORY_SLIDES.length);
    }
    const audioData = AUDIO_MAP[slide.audioKey];
    if (audioData) {
      narrate(audioData, !muted);
    }
    return () => stopNarration();
  }, [slideIdx, muted, onSlideChange]);

  const goNext = () => {
    if (slideIdx < STORY_SLIDES.length - 1) {
      setSlideIdx(i => i + 1);
    } else {
      onDone();
    }
  };

  const goPrev = () => {
    if (slideIdx > 0) setSlideIdx(i => i - 1);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-3 sm:p-5 relative overflow-hidden select-none z-10">
      <BgSymbols />

      {/* Main Story Card with Maximum Grade 4 Visual Legibility & Scaled Image */}
      <div className="w-full max-w-5xl max-h-[92vh] bg-[#160b36]/95 border-2 border-purple-400/40 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 items-center fade-in-up z-20 my-auto overflow-hidden">
        {/* Left Column: Extra Large Image Illustration */}
        <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-white/20 h-80 sm:h-[420px] md:h-[450px] w-full bg-black/40 flex items-center justify-center shrink-0">
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover rounded-3xl hover:scale-105 transition-transform duration-500"
          />
        </div>

        {/* Right Column: Extra Large Typography & Callout Pills */}
        <div className="flex flex-col items-start text-left justify-center gap-4.5 overflow-y-auto max-h-full py-1">
          {/* Slide Title */}
          <h2 className="font-display font-900 text-3xl sm:text-4xl md:text-5xl text-amber-400 leading-tight drop-shadow-md">
            {slide.title}
          </h2>

          {/* Body Narrative */}
          <p className="text-slate-100 text-xl sm:text-2xl leading-relaxed font-extrabold drop-shadow-sm">
            {slide.body}
          </p>

          {/* Pull-Quote Sparkle Pill */}
          <div className="w-full bg-[#1e0e45] border-2 border-amber-400/60 rounded-2xl px-6 py-3.5 text-center text-amber-300 font-display font-900 text-lg sm:text-xl flex items-center justify-center gap-3 shadow-lg">
            <span className="shrink-0 text-2xl">✨</span>
            <span className="leading-snug">"{slide.quote}"</span>
            <span className="shrink-0 text-2xl">✨</span>
          </div>

          {/* Mascot Speech Bubble Pill */}
          <div className="flex items-center gap-4 w-full mt-1">
            <div className="w-16 h-16 rounded-full bg-amber-400 flex items-center justify-center text-4xl shadow-lg shrink-0">
              🦁
            </div>
            <div className="bg-white text-[#0c031d] rounded-2xl px-7 py-3.5 font-display font-900 text-lg sm:text-xl shadow-xl flex-1 text-left leading-snug">
              {slide.bubble}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation Row: Back, Dots, Next */}
      <div className="w-full max-w-4xl flex items-center justify-between mt-3 z-20 shrink-0">
        <button
          onClick={goPrev}
          disabled={slideIdx === 0}
          className="bg-[#1c0d3a]/90 hover:bg-[#2c1859] border-2 border-white/30 text-white font-display font-900 text-xl sm:text-2xl px-10 py-4 rounded-full cursor-pointer transition disabled:opacity-30 disabled:cursor-not-allowed shadow-xl hover:scale-105"
        >
          ← Back
        </button>

        {/* Dots Indicator */}
        <div className="flex items-center gap-3.5">
          {STORY_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlideIdx(i)}
              className={`rounded-full transition-all cursor-pointer ${
                i === slideIdx
                  ? 'w-4.5 h-4.5 bg-amber-400 shadow-[0_0_18px_rgba(250,204,21,0.9)]'
                  : 'w-3.5 h-3.5 bg-white/30 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        <button
          onClick={goNext}
          className="btn-gold text-xl sm:text-2xl px-11 py-4 font-900 flex items-center gap-2 shadow-[0_0_35px_rgba(250,204,21,0.85)] hover:scale-105"
        >
          <span>{slideIdx === STORY_SLIDES.length - 1 ? 'Enter Lab 🧪' : 'Next'}</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
