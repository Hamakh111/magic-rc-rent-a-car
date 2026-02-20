import React, { useState, useEffect } from 'react';
import { Timer, Tag } from 'lucide-react';

const UrgentBanner: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState({ hours: 12, minutes: 0, seconds: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 12, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const format = (n: number) => n.toString().padStart(2, '0');

  return (
    <div className="h-10 gradient-burgundy text-white flex items-center justify-center text-xs md:text-sm font-bold px-4 z-[60] fixed top-0 w-full shadow-md relative overflow-hidden">
      {/* Animated shimmer sweep */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-[shimmerSweep_3s_infinite]" style={{ animationTimingFunction: 'linear' }}></div>

      <div className="flex items-center gap-2 relative z-10">
        <span className="animate-sparkle text-magic-gold hidden sm:inline">✦</span>
        <Timer size={16} className="hidden sm:block animate-pulse" />
        <span className="bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] uppercase tracking-wider hidden sm:inline-block border border-white/10">Limited Offer</span>
        <span>15% OFF ends in:
          <span className="font-mono inline-flex gap-1 ml-1">
            <span className="bg-white/20 backdrop-blur-sm px-1.5 py-0.5 rounded text-magic-gold">{format(timeLeft.hours)}</span>
            <span className="text-magic-gold">:</span>
            <span className="bg-white/20 backdrop-blur-sm px-1.5 py-0.5 rounded text-magic-gold">{format(timeLeft.minutes)}</span>
            <span className="text-magic-gold">:</span>
            <span className="bg-white/20 backdrop-blur-sm px-1.5 py-0.5 rounded text-magic-gold">{format(timeLeft.seconds)}</span>
          </span>
        </span>
        <Tag size={16} className="ml-1" />
      </div>
    </div>
  );
};

export default UrgentBanner;