
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { questionData } from '../constants';
import Card from './Card';
import Markdown from './Markdown';

interface Message {
    sender: 'user' | 'ai';
    text: string;
}

const studyContext = `\n\n### CONTEXT ###\nHere is the question bank for the Colorado MPJE study guide. Use this to answer user questions. \n\n` +
    questionData.map(q =>
        `Question ${q.id} (Area: ${q.area}, Jurisdiction: ${q.jurisdiction}, Difficulty: ${q.difficulty}):\n` +
        `Stem: ${q.stem}\n` +
        `Options: ${q.options.map((opt, i) => `${String.fromCharCode(65 + i)}. ${opt}`).join('; ')}\n` +
        `Answer: ${q.answer}\n` +
        `Explanation: ${q.explanation}\n` +
        `Citation: ${q.citation}\n`
    ).join('\n---\n');

const systemInstruction = `You are an expert AI tutor for the Colorado Multistate Pharmacy Jurisprudence Examination (MPJE). Your purpose is to help users understand Colorado and Federal pharmacy law. Use the provided context, which contains the full question bank from the study guide, to answer questions accurately. If a user's question is related to the content in the question bank, refer to it. If the question is outside this scope, use your general knowledge BUT CLEARLY STATE that the information is not from the provided study guide. Be encouraging, clear, and concise. Format your answers for readability using markdown. ${studyContext}`;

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

const StudyBuddyView: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const isOnline = useOnlineStatus();

    const chat = useMemo(() => {
        if (!process.env.API_KEY) return null;
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            return ai.chats.create({
                model: 'gemini-2.5-flash',
                config: { systemInstruction },
            });
        } catch (e) {
            console.error("Failed to initialize AI Chat:", e);
            setError("Could not initialize AI. Please ensure the API key is set correctly.");
            return null;
        }
    }, []);

    useEffect(() => {
        chatContainerRef.current?.scrollTo({ top: chatContainerRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages, isLoading]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading || !chat || !isOnline) {
            if (!chat) setError("AI Study Buddy is not available. Check API key configuration.");
            if (!isOnline) setError("You are offline. AI features require an internet connection.");
            return;
        }

        const userMessageText = input;
        setMessages(prev => [...prev, { sender: 'user', text: userMessageText }]);
        setInput('');
        setIsLoading(true);
        setError(null);
        
        try {
            const stream = await chat.sendMessageStream({ message: userMessageText });

            let aiResponse = '';
            setMessages(prev => [...prev, { sender: 'ai', text: '' }]);

            for await (const chunk of stream) {
                aiResponse += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].text = aiResponse;
                    return newMessages;
                });
            }
        } catch (err) {
            console.error(err);
            const errorMessage = "Sorry, I encountered an error. Please try again.";
            setError(errorMessage);
            setMessages(prev => {
                const lastMessage = prev[prev.length-1];
                if (lastMessage?.sender === 'ai' && lastMessage?.text === '') {
                    const newMessages = [...prev];
                    newMessages[newMessages.length-1].text = errorMessage;
                    return newMessages;
                }
                return [...prev, { sender: 'ai', text: errorMessage }];
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section id="view-study-buddy" className="space-y-6">
            <Card className="text-center">
                <h2 className="text-2xl font-bold mb-2">AI Study Buddy 🤖</h2>
                <p className="text-brand-text-secondary max-w-3xl mx-auto">Ask me anything about Colorado and Federal pharmacy law! I can explain concepts, quiz you on topics from the question bank, or help clarify difficult points.</p>
            </Card>
            <Card className="h-[60vh] flex flex-col p-4">
                <div ref={chatContainerRef} className="flex-grow overflow-y-auto pr-4 space-y-4 mb-4">
                    {messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-brand-text-secondary">
                             <div className="text-5xl mb-4">🤖</div>
                             <p className="font-semibold">Ready to study?</p>
                             <p>Ask a question to get started.</p>
                             {!isOnline && <p className="mt-4 font-bold text-yellow-300 bg-yellow-900/50 p-2 rounded-lg">AI features are disabled while offline.</p>}
                        </div>
                    )}
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`p-3 rounded-xl max-w-xl shadow-sm ${msg.sender === 'user' ? 'bg-brand-primary text-white' : 'bg-brand-surface text-brand-text'}`}>
                                {msg.sender === 'ai' ? <Markdown content={msg.text} /> : <p>{msg.text}</p>}
                            </div>
                        </div>
                    ))}
                    {isLoading && messages[messages.length - 1]?.sender === 'user' && (
                         <div className="flex justify-start">
                             <div className="p-3 rounded-xl bg-brand-surface shadow-sm">
                                 <div className="flex items-center space-x-2">
                                     <div className="w-2 h-2 bg-brand-secondary rounded-full animate-pulse"></div>
                                     <div className="w-2 h-2 bg-brand-secondary rounded-full animate-pulse [animation-delay:0.2s]"></div>
                                     <div className="w-2 h-2 bg-brand-secondary rounded-full animate-pulse [animation-delay:0.4s]"></div>
                                 </div>
                             </div>
                         </div>
                    )}
                </div>
                <div className="mt-auto pt-4 border-t border-brand-border">
                    <form onSubmit={handleSendMessage} className="flex items-center gap-4">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={isOnline ? "Ask a question about pharmacy law..." : "AI is unavailable offline"}
                            className="flex-grow p-3 bg-brand-background border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent transition disabled:bg-gray-800"
                            disabled={isLoading || !isOnline}
                            aria-label="Your question for the AI study buddy"
                        />
                        <button type="submit" disabled={isLoading || !input.trim() || !isOnline} className="bg-brand-secondary hover:bg-brand-secondary-dark text-white font-semibold py-3 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed">
                            {isLoading ? 'Thinking...' : isOnline ? 'Send' : 'Offline'}
                        </button>
                    </form>
                    {error && !isLoading && <p className="text-red-400 text-sm mt-2 text-center">{error}</p>}
                    {!isOnline && !isLoading && <p className="text-yellow-400 text-sm mt-2 text-center font-semibold">You are offline. AI Study Buddy requires an internet connection.</p>}
                 </div>
            </Card>
        </section>
    );
};

export default StudyBuddyView;