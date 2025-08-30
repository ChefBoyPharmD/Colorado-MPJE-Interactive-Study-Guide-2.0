import React from 'react';

interface ProgressBarProps {
  value: number; // 0 to 100
  label: string;
  colorClass?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ value, label, colorClass = 'bg-brand-primary' }) => {
  const displayValue = value.toFixed(1);
  return (
    <div className="w-full mb-3">
      <div className="flex justify-between mb-1">
        <span className="text-sm font-medium text-brand-text">{label}</span>
        <span className="text-sm font-medium text-brand-text">{displayValue}%</span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-2.5">
        <div className={`${colorClass} h-2.5 rounded-full transition-all duration-500 ease-out`} style={{ width: `${value}%` }}></div>
      </div>
    </div>
  );
};

export default ProgressBar;