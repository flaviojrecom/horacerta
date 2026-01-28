import React from 'react';
import { cn } from '../lib/utils';

interface LogoProps {
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ className }) => {
  return (
    <div className={cn("flex items-center gap-1 text-2xl font-black tracking-tighter select-none", className)}>
      <span className="text-foreground">H</span>
      <div className="relative w-6 h-6 flex items-center justify-center">
        {/* Outer Circle */}
        <div className="absolute inset-0 border-[2.5px] border-primary rounded-full"></div>
        
        {/* The "L" Shape (12:15) */}
        <div 
          className="absolute w-[2.5px] h-[8px] bg-primary rounded-full" 
          style={{ bottom: '50%', left: 'calc(50% - 1.25px)' }}
        ></div>
        <div 
          className="absolute h-[2.5px] w-[8px] bg-primary rounded-full" 
          style={{ left: '50%', top: 'calc(50% - 1.25px)' }}
        ></div>
      </div>
      <span className="text-foreground">RA</span>
      <span className="text-primary">CERTA</span>
    </div>
  );
};

export default Logo;