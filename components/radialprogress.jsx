import React, { useEffect, useMemo, useId, useState } from 'react';

const clampPercent = (n) => {
  const x = Number.isFinite(Number(n)) ? Number(n) : 0;
  return Math.max(0, Math.min(100, x));
};

const normalizeMetricKey = (label) => {
  const s = String(label ?? '').trim().toLowerCase();
  if (s === 'rain chance' || s === 'rain' || s === 'precipitation' || s === 'precip') return 'rain';
  if (s === 'humidity' || s === 'humid') return 'humidity';
  if (s === 'pressure' || s === 'air pressure') return 'pressure';
  return 'other';
};

const normalizePercentInput = (n) => {
  const x = Number.isFinite(Number(n)) ? Number(n) : 0;
  // If API gives 0..1, treat it as fraction.
  return clampPercent(x > 0 && x <= 1 ? x * 100 : x);
};

const pressureToPercent = (hPa) => {
  const x = Number.isFinite(Number(hPa)) ? Number(hPa) : 0;
  // Typical sea-level pressure band. Used only to drive the ring.
  const min = 980;
  const max = 1050;
  const p = ((x - min) / (max - min)) * 100;
  return clampPercent(p);
};

const getMetricInfo = (label) => {
  switch (String(label ?? '').toLowerCase()) {
    case 'rain chance':
      return {
        icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />,
        unit: '%',
        color: 'from-blue-400 via-blue-300 to-white'
      };
    case 'humidity':
      return {
        icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />,
        unit: '%',
        color: 'from-teal-400 via-teal-300 to-white'
      };
    case 'pressure':
      return {
        icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />,
        unit: 'hPa',
        color: 'from-purple-400 via-purple-300 to-white'
      };
    default:
      return {
        icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />,
        unit: '%',
        color: 'from-purple-400 via-purple-300 to-white'
      };
  }
};

const computeLevel = (metricKey, rawValue) => {
  switch (metricKey) {
    case 'rain': {
      const p = normalizePercentInput(rawValue);
      if (p >= 70) return 'High';
      if (p >= 30) return 'Medium';
      return 'Low';
    }
    case 'humidity': {
      const p = normalizePercentInput(rawValue);
      if (p >= 75) return 'High';
      if (p >= 45) return 'Medium';
      return 'Low';
    }
    case 'pressure': {
      const hPa = Number.isFinite(Number(rawValue)) ? Number(rawValue) : 0;
      if (hPa >= 1020) return 'High';
      if (hPa >= 1000) return 'Medium';
      return 'Low';
    }
    default: {
      const p = normalizePercentInput(rawValue);
      if (p >= 67) return 'High';
      if (p >= 34) return 'Medium';
      return 'Low';
    }
  }
};

const AnimatedRadialProgress = ({ value = 0, label = "Progress", level, duration = 1000 }) => {
  const [animatedValue, setAnimatedValue] = useState(0);
  const gradientId = useId();
  const metricKey = useMemo(() => normalizeMetricKey(label), [label]);
  const metricInfo = useMemo(() => getMetricInfo(label), [label]);

  const { targetDisplay, targetProgress } = useMemo(() => {
    if (metricKey === 'pressure') {
      const hPa = Number.isFinite(Number(value)) ? Math.round(Number(value)) : 0;
      return { targetDisplay: hPa, targetProgress: pressureToPercent(hPa) };
    }
    const p = normalizePercentInput(value);
    return { targetDisplay: Math.round(p), targetProgress: p };
  }, [metricKey, value]);

  useEffect(() => {
    const target = targetDisplay;
    const start = animatedValue;
    const startTs = performance.now();
    let raf = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - startTs) / Math.max(1, duration));
      const next = start + (target - start) * t;
      setAnimatedValue(Math.round(next));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetDisplay, duration]);

  const strokeWidth = 12;
  const radius = 50 - strokeWidth / 2; // 44
  const circumference = 2 * Math.PI * radius;
  const progress = (targetProgress / 100) * circumference;
  const computedLevel = useMemo(() => computeLevel(metricKey, value), [metricKey, value]);
  const displayLevel = level ?? computedLevel;

  return (
  <div className="w-full max-w-md mx-auto transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
  <div className="relative bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-2xl p-5 sm:p-8 shadow-2xl border border-slate-700/50">
    {/* Header */}
    <div className="flex items-center justify-between mb-4 sm:mb-8">
      <div className="flex items-center gap-2">
        <svg className="w-4 h-4 sm:w-7 sm:h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          {metricInfo.icon}
        </svg>
        <span className="text-white font-medium text-base sm:text-lg">{label}</span>
      </div>
      <span className="text-slate-400 text-base sm:text-lg font-medium">{displayLevel}</span>
    </div>

        {/* Radial Progress */}
        <div className="flex justify-center mt-10 ">
          <div className="relative w-26 h-24 sm:w-36 sm:h-33">
        
            <div className="absolute inset-0  bg-purple-600/10 rounded-full blur-xl"></div>
            
        
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <defs>
             
                <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6b21a8" />
                  <stop offset="50%" stopColor="#7c3aed" />
                  <stop offset="100%" stopColor="#9333ea" />
                </linearGradient>
                
            
                <filter id="sharpGlow">
                  <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                  <feComposite in="coloredBlur" in2="SourceAlpha" operator="in" result="clipped"/>
                  <feMerge>
                    <feMergeNode in="clipped"/>
                    <feMergeNode in="clipped"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#1e293b"
                strokeWidth="6"
              />
              
              
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={`url(#${gradientId})`}
                strokeWidth="12"
                strokeLinecap="butt"
                strokeDasharray={circumference}
                strokeDashoffset={circumference - progress}
                filter="url(#sharpGlow)"
                className="transition-all duration-1000 ease-out"
              />
              
              
              <circle
                cx="50"
                cy="50"
                r={radius - strokeWidth / 2}
                fill="none"
                stroke="#000"
                strokeWidth="1"
                opacity="0.3"
              />
            </svg>
            {/* Percentage text */}
             <div className="absolute inset-0 flex items-center justify-center">
              <span className={`text-2xl font-bold bg-gradient-to-br ${metricInfo.color} bg-clip-text text-transparent drop-shadow-lg`}>
                {animatedValue}{metricInfo.unit}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimatedRadialProgress;