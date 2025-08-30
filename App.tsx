import React, { useState, useEffect } from 'react';
import { ViewName } from './types';
import Navbar from './components/Navbar';
import DashboardView from './components/DashboardView';
import QuizView from './components/QuizView';
import QuestionBankView from './components/QuestionBankView';
import StatsView from './components/StatsView';

const App: React.FC = () => {
    const [currentView, setCurrentView] = useState<ViewName>('dashboard');
    const [installPrompt, setInstallPrompt] = useState<Event | null>(null);

    useEffect(() => {
        // Register service worker for PWA
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js').then(registration => {
                    console.log('SW registered: ', registration);
                }).catch(registrationError => {
                    console.log('SW registration failed: ', registrationError);
                });
            });
        }

        // Handle PWA installation prompt
        const handleBeforeInstallPrompt = (e: Event) => {
            e.preventDefault();
            setInstallPrompt(e);
        };
        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        };
    }, []);

    const handleInstallClick = () => {
        if (!installPrompt) return;
        (installPrompt as any).prompt();
        (installPrompt as any).userChoice.then((choiceResult: { outcome: string }) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('User accepted the A2HS prompt');
            } else {
                console.log('User dismissed the A2HS prompt');
            }
            setInstallPrompt(null);
        });
    };

    const renderView = () => {
        switch (currentView) {
            case 'quiz':
                return <QuizView />;
            case 'review':
                return <QuestionBankView />;
            case 'stats':
                return <StatsView />;
            case 'dashboard':
            default:
                return <DashboardView />;
        }
    };

    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-7xl">
            <header className="text-center mb-8">
                <h1 className="text-3xl sm:text-4xl font-bold text-brand-text">Colorado MPJE Interactive Study Guide</h1>
                <p className="text-lg text-brand-text-secondary mt-2">An interactive tool to prepare for the 2025 Pharmacy Law Exam</p>
            </header>

            <Navbar 
                currentView={currentView} 
                setCurrentView={setCurrentView}
                installPrompt={installPrompt}
                onInstallClick={handleInstallClick}
            />

            <main id="main-content">
                {renderView()}
            </main>
        </div>
    );
};

export default App;