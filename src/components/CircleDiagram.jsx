import React from 'react';

export function CircleDiagram({ diagramData, size = 180 }) {
  if (!diagramData) return null;

  const { radius = 5, diameter = 10, mode = 'radius', radius2 } = diagramData;

  if (mode === 'compare') {
    return (
      <div className="flex items-center justify-center gap-6 my-2">
        <div className="flex flex-col items-center">
          <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 200 200" className="drop-shadow-[0_0_12px_rgba(139,92,246,0.5)]">
            <circle cx="100" cy="100" r="70" fill="rgba(139, 92, 246, 0.15)" stroke="#a78bfa" strokeWidth="4" />
            <circle cx="100" cy="100" r="4" fill="#facc15" />
            <line x1="100" y1="100" x2="170" y2="100" stroke="#facc15" strokeWidth="3" strokeDasharray="4 2" />
            <text x="135" y="90" fill="#facc15" fontSize="16" fontWeight="900" textAnchor="middle">r = {radius}</text>
          </svg>
          <span className="font-display font-800 text-purple-300 text-xs mt-1">Circle A</span>
        </div>

        <div className="flex flex-col items-center">
          <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 200 200" className="drop-shadow-[0_0_12px_rgba(56,189,248,0.5)]">
            <circle cx="100" cy="100" r="85" fill="rgba(56, 189, 248, 0.15)" stroke="#38bdf8" strokeWidth="4" />
            <circle cx="100" cy="100" r="4" fill="#facc15" />
            <line x1="100" y1="100" x2="185" y2="100" stroke="#facc15" strokeWidth="3" strokeDasharray="4 2" />
            <text x="142" y="90" fill="#facc15" fontSize="16" fontWeight="900" textAnchor="middle">r = {radius2}</text>
          </svg>
          <span className="font-display font-800 text-cyan-300 text-xs mt-1">Circle B</span>
        </div>
      </div>
    );
  }

  const cx = 100;
  const cy = 100;
  const r = 70;

  return (
    <div className="flex flex-col items-center justify-center my-2">
      <svg width={size} height={size} viewBox="0 0 200 200" className="drop-shadow-[0_0_18px_rgba(250,204,21,0.35)]">
        {/* Outer glowing circumference line */}
        <circle cx={cx} cy={cy} r={r} fill="rgba(46, 30, 90, 0.4)" stroke="#facc15" strokeWidth="4" />

        {/* Outer dashed highlight ring for circumference */}
        <circle cx={cx} cy={cy} r={r + 6} fill="none" stroke="#a78bfa" strokeWidth="2" strokeDasharray="6 4" opacity="0.7" />

        {/* Center Point */}
        <circle cx={cx} cy={cy} r="5" fill="#ffffff" />

        {/* Mode specific lines & labels */}
        {mode === 'radius' && (
          <g>
            <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#facc15" strokeWidth="4" />
            <text x={cx + r / 2} y={cy - 10} fill="#facc15" fontSize="18" fontWeight="900" textAnchor="middle">
              r = {radius}
            </text>
          </g>
        )}

        {mode === 'diameter' && (
          <g>
            <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke="#38bdf8" strokeWidth="4" />
            <text x={cx} y={cy - 12} fill="#38bdf8" fontSize="18" fontWeight="900" textAnchor="middle">
              d = {diameter}
            </text>
          </g>
        )}

        {mode === 'find_d' && (
          <g>
            <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke="#f43f5e" strokeWidth="4" strokeDasharray="5 3" />
            <text x={cx} y={cy - 12} fill="#f43f5e" fontSize="20" fontWeight="900" textAnchor="middle">
              d = ?
            </text>
          </g>
        )}

        {mode === 'find_r' && (
          <g>
            <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#f43f5e" strokeWidth="4" strokeDasharray="5 3" />
            <text x={cx + r / 2} y={cy - 12} fill="#f43f5e" fontSize="20" fontWeight="900" textAnchor="middle">
              r = ?
            </text>
          </g>
        )}

        {mode === 'rotation' && (
          <g>
            <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#4ade80" strokeWidth="4" />
            <text x={cx + r / 2} y={cy - 10} fill="#4ade80" fontSize="17" fontWeight="900" textAnchor="middle">
              r = {radius}
            </text>
            <path d="M 165 70 A 70 70 0 0 1 170 115" fill="none" stroke="#4ade80" strokeWidth="3" markerEnd="url(#arrow)" />
          </g>
        )}
      </svg>
    </div>
  );
}
