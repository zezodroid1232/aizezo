import React, { useState, useRef, useEffect, FormEvent } from 'react';
import { Chat } from '@google/genai';
import { ChatMessage, GroundingSource } from '../types';
import * as geminiService from '../services/geminiService';
import SendIcon from './icons/SendIcon';
import BotIcon from './icons/BotIcon';
import UserIcon from './icons/UserIcon';
import LinkIcon from './icons/LinkIcon';

interface ChatInterfaceProps {
    chatSession: Chat | null;
    messages: ChatMessage[];
    setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

const uniqueId = () => `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

const ChatInterface: React.FC<ChatInterfaceProps> = ({ chatSession, messages, setMessages }) => {
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [input]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading || !chatSession) return;

        const userInput: ChatMessage = { id: uniqueId(), text: input, sender: 'user' };
        setMessages(prev => [...prev, userInput]);
        setInput('');
        setIsLoading(true);

        const botTypingId = uniqueId();
        const botTyping: ChatMessage = { id: botTypingId, text: '', sender: 'bot', isTyping: true };
        setMessages(prev => [...prev, botTyping]);

        try {
            const resultStream = await geminiService.sendChatMessage(chatSession, input);

            let botResponseText = '';
            let botMessageId: string | null = null;
            
            for await (const chunk of resultStream) {
                if (!botMessageId) {
                    botMessageId = uniqueId();
                    setMessages(prev => prev.map(msg => msg.id === botTypingId ? { ...msg, id: botMessageId, isTyping: false } : msg));
                }

                botResponseText += chunk.text;
                
                setMessages(prev =>
                    prev.map(msg =>
                        msg.id === botMessageId
                            ? { ...msg, text: botResponseText, sender: 'bot' }
                            : msg
                    )
                );
            }
            if (!botMessageId) { // Handle case where stream is empty
                 setMessages(prev => prev.filter(msg => msg.id !== botTypingId));
            }

        } catch (error) {
            console.error("Chat error:", error);
            const errorMessage: ChatMessage = { id: uniqueId(), text: 'عذراً، حدث خطأ ما. حاول مرة أخرى.', sender: 'bot' };
            setMessages(prev => [...prev.filter(m => m.id !== botTypingId), errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto flex flex-col h-[75vh] bg-slate-800/40 backdrop-blur-lg rounded-xl border border-slate-700/80 shadow-2xl shadow-black/20 animate-fade-in">
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto">
                <div className="space-y-6">
                    {messages.map((message) => (
                        <div key={message.id} className={`flex items-start gap-3 sm:gap-4 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {message.sender === 'bot' && (
                                <div className="w-9 h-9 sm:w-10 sm:h-10 flex-shrink-0 bg-gradient-to-br from-sky-400 to-indigo-500 rounded-full flex items-center justify-center shadow-lg">
                                    <BotIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                                </div>
                            )}
                            
                            <div className={`max-w-md lg:max-w-xl p-3 sm:p-4 rounded-2xl shadow-md ${message.sender === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-slate-700 text-slate-200 rounded-bl-none'}`}>
                                {message.isTyping ? (
                                    <div className="flex items-center justify-center space-x-1 space-x-reverse px-2 py-1">
                                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse"></span>
                                    </div>
                                ) : (
                                    <p className="whitespace-pre-wrap text-base sm:text-lg leading-relaxed">{message.text}</p>
                                )}
                            </div>
                            
                            {message.sender === 'user' && (
                                <div className="w-9 h-9 sm:w-10 sm:h-10 flex-shrink-0 bg-slate-600 rounded-full flex items-center justify-center shadow-lg">
                                    <UserIcon className="w-5 h-5 sm:w-6 sm:h-6 text-slate-200" />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                <div ref={messagesEndRef} />
            </div>

            <div className="p-3 sm:p-4 border-t border-slate-700/80 bg-slate-800/20">
                <form onSubmit={handleSubmit} className="relative">
                    <textarea
                        ref={textareaRef}
                        rows={1}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit(e);
                            }
                        }}
                        placeholder="اسأل ZEZOAI أي شيء..."
                        disabled={isLoading}
                        className="w-full pl-12 pr-4 py-3 bg-slate-700/80 border border-slate-600 rounded-2xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/80 transition-all duration-300 resize-none max-h-40 overflow-y-auto"
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="group absolute top-1/2 left-2 -translate-y-1/2 flex items-center justify-center w-10 h-10 text-slate-400 hover:text-sky-400 disabled:text-slate-600 disabled:cursor-not-allowed transition-colors duration-300 rounded-full"
                    >
                        <SendIcon className="w-6 h-6 transform group-hover:scale-110 transition-transform" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatInterface;
