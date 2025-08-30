import React from 'react';
import { ViewName } from '../types';

interface NavLinkProps {
    label: string;
    icon: string;
    isActive: boolean;
    onClick: () => void;
}

const NavLink: React.FC<NavLinkProps> = ({ label, icon, isActive, onClick }) => {
    const baseClasses = "flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 cursor-pointer font-medium";
    const activeClasses = "bg-brand-primary text-white shadow-sm";
    const inactiveClasses = "text-brand-text-secondary hover:bg-brand-background";

    return (
        <a onClick={onClick} className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}>
            <span>{icon}</span>
            <span className="hidden sm:inline">{label}</span>
        </a>
    );
};


interface NavbarProps {
    currentView: ViewName;
    setCurrentView: (view: ViewName) => void;
    installPrompt: Event | null;
    onInstallClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, setCurrentView, installPrompt, onInstallClick }) => {
    return (
        <nav className="flex justify-center items-center mb-8 bg-brand-surface p-2 rounded-lg border border-brand-border flex-wrap gap-2">
            <NavLink
                label="Dashboard"
                icon="📊"
                isActive={currentView === 'dashboard'}
                onClick={() => setCurrentView('dashboard')}
            />
            <NavLink
                label="Quiz"
                icon="📝"
                isActive={currentView === 'quiz'}
                onClick={() => setCurrentView('quiz')}
            />
            <NavLink
                label="Bank"
                icon="📚"
                isActive={currentView === 'review'}
                onClick={() => setCurrentView('review')}
            />
            <NavLink
                label="Stats"
                icon="📈"
                isActive={currentView === 'stats'}
                onClick={() => setCurrentView('stats')}
            />
            {installPrompt && (
                <button
                    onClick={onInstallClick}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-brand-secondary text-white hover:bg-brand-secondary-dark transition-all duration-200 shadow-sm"
                    title="Install App"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                    <span className="hidden sm:inline">Install App</span>
                </button>
            )}
        </nav>
    );
};

export default Navbar;