"use client";

interface LogoProps {
  size?: "small" | "medium" | "large";
}

export default function Logo({ size = "medium" }: LogoProps) {
  const sizeClasses = {
    small: "w-8 h-8",
    medium: "w-12 h-12",
    large: "w-20 h-20",
  };

  const textClasses = {
    small: "text-lg",
    medium: "text-2xl",
    large: "text-4xl",
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`relative ${sizeClasses[size]}`}>
        <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
          {/* Outer ring */}
          <circle cx="50" cy="50" r="46" stroke="url(#logoGrad)" strokeWidth="2" opacity="0.5" />
          <circle cx="50" cy="50" r="40" stroke="url(#logoGrad)" strokeWidth="1" opacity="0.3" />
          
          {/* Neural network nodes */}
          <circle cx="50" cy="25" r="4" fill="#00d4ff" opacity="0.9" />
          <circle cx="75" cy="40" r="3" fill="#14b8a6" opacity="0.8" />
          <circle cx="75" cy="65" r="3" fill="#3b82f6" opacity="0.8" />
          <circle cx="50" cy="75" r="4" fill="#00d4ff" opacity="0.9" />
          <circle cx="25" cy="65" r="3" fill="#14b8a6" opacity="0.8" />
          <circle cx="25" cy="40" r="3" fill="#3b82f6" opacity="0.8" />
          
          {/* Connections */}
          <line x1="50" y1="25" x2="75" y2="40" stroke="#00d4ff" strokeWidth="1" opacity="0.4" />
          <line x1="75" y1="40" x2="75" y2="65" stroke="#14b8a6" strokeWidth="1" opacity="0.4" />
          <line x1="75" y1="65" x2="50" y2="75" stroke="#3b82f6" strokeWidth="1" opacity="0.4" />
          <line x1="50" y1="75" x2="25" y2="65" stroke="#00d4ff" strokeWidth="1" opacity="0.4" />
          <line x1="25" y1="65" x2="25" y2="40" stroke="#14b8a6" strokeWidth="1" opacity="0.4" />
          <line x1="25" y1="40" x2="50" y2="25" stroke="#3b82f6" strokeWidth="1" opacity="0.4" />
          
          {/* Cross connections */}
          <line x1="50" y1="25" x2="50" y2="75" stroke="#00d4ff" strokeWidth="0.5" opacity="0.2" />
          <line x1="25" y1="40" x2="75" y2="65" stroke="#14b8a6" strokeWidth="0.5" opacity="0.2" />
          <line x1="75" y1="40" x2="25" y2="65" stroke="#3b82f6" strokeWidth="0.5" opacity="0.2" />
          
          {/* Center drone icon */}
          <path d="M42 50 L50 42 L58 50 L50 58 Z" fill="#00d4ff" opacity="0.6" />
          <circle cx="50" cy="50" r="5" fill="#00d4ff" opacity="0.9" />
          
          {/* Propeller lines */}
          <line x1="40" y1="40" x2="35" y2="35" stroke="#00d4ff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          <line x1="60" y1="40" x2="65" y2="35" stroke="#00d4ff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          <line x1="60" y1="60" x2="65" y2="65" stroke="#00d4ff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          <line x1="40" y1="60" x2="35" y2="65" stroke="#00d4ff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          
          <defs>
            <linearGradient id="logoGrad" x1="0" y1="0" x2="100" y2="100">
              <stop offset="0%" stopColor="#00d4ff" />
              <stop offset="50%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 bg-cyan-accent/10 rounded-full blur-xl" />
      </div>
      <h1 className={`font-bold ${textClasses[size]} text-transparent bg-clip-text bg-gradient-to-r from-cyan-accent via-teal-accent to-blue-accent glow-text-cyan`}>
        NeuroPilot
      </h1>
    </div>
  );
}
