import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Question } from '../types';
import Markdown from './Markdown';

interface AiDeepDiveProps {
    question: Question;
}

const useOnlineStatus = () => {
    const [isOnline, setIsOnline] = useState(() => typeof navigator !== 'undefined' ? navigator.onLine : true);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    return isOnline;
};


const AiDeepDive: React.FC<AiDeepDiveProps> = ({ question }) => {
    const [explanation, setExplanation] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const isOnline = useOnlineStatus();

    const getExplanation = async () => {
        if (!isOnline) {
            setError("You are offline. This feature requires an internet connection.");
            return;
        }
        if (!process.env.API_KEY) {
            setError("AI feature not available. API key is missing.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setExplanation(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `You are a pharmacy law expert tutoring a student for the Colorado MPJE. Provide a clear, simple summary of the key points of the law cited in the following question. Focus on the practical application and why the correct answer is right. Be encouraging and easy to understand. Format your response using markdown.\n\n---\n\n**Question Stem:**\n${question.stem}\n\n**Correct Answer & Explanation:**\n${question.explanation}\n\n**Citation:**\n${question.citation}\n\n---\n\nPlease explain the concept.`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            setExplanation(response.text);

        } catch (err) {
            console.error(err);
            setError("Sorry, I couldn't fetch an explanation. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="mt-3">
            {!explanation && !isLoading && !error && (
                 <button 
                    onClick={getExplanation} 
                    disabled={!isOnline}
                    className="text-sm text-brand-secondary hover:text-brand-secondary-dark font-semibold flex items-center gap-1 transition-transform hover:scale-105 disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:scale-100"
                    title={!isOnline ? "This feature is disabled while offline" : "Get an AI-powered explanation"}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    {isOnline ? 'Explain this with AI' : 'AI Offline'}
                </button>
            )}

            {isLoading && (
                <div className="flex items-center space-x-2 text-sm text-brand-text-secondary p-2">
                    <div className="w-2 h-2 bg-brand-secondary rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-brand-secondary rounded-full animate-pulse [animation-delay:0.2s]"></div>
                    <div className="w-2 h-2 bg-brand-secondary rounded-full animate-pulse [animation-delay:0.4s]"></div>
                    <span>Generating deeper explanation...</span>
                </div>
            )}
            
            {error && <p className="text-sm text-red-400 mt-2 p-2">{error}</p>}

            {explanation && (
                <div className="p-4 bg-blue-900/30 border-l-4 border-blue-400 rounded-r-md animate-fade-in text-sm">
                     <Markdown content={explanation} />
                </div>
            )}
        </div>
    );
};

export default AiDeepDive;