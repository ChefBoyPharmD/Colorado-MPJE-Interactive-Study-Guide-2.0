
import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '' }) => {
    return (
        <div className={`bg-brand-surface rounded-xl border border-brand-border p-6 transition-all duration-300 ease-in-out ${className}`}>
            {children}
        </div>
    );
};

export default Card;