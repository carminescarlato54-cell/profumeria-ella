import React from 'react';

interface LogoProps {
  className?: string;
  light?: boolean;
}

export const LogoText: React.FC<LogoProps> = ({ className = "", light = false }) => {
  return (
    <div className={`font-serif font-bold tracking-tight text-2xl md:text-4xl ${className} ${light ? "text-white" : "text-black"}`}>
      Profumeria <span className="text-[#b9287d]">Ella</span>
    </div>
  );
};