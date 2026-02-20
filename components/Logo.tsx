import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark';
}

const Logo: React.FC<LogoProps> = ({ className = '', variant = 'dark' }) => {
  return (
    <img
      src="/logo1.png"
      alt="MAGIC RC RENT A CAR"
      className={`h-20 w-auto object-contain ${className}`}
    />
  );
};

export default Logo;