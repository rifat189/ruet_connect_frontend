import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../db';
import { User } from '../types';
import { MessageCircle, X, Send, Minimize2 } from 'lucide-react';

const ChatWidget: React.FC = () => {
    const { user } = useAuth();
    const { onlineUsers, sendMessage, messages, activeConversationId, setActiveConversationId } = useSocket();
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [localMessage, setLocalMessage] = useState('');
    const [isMinimized, setIsMinimized] = useState(false);
    const [connections, setConnections] = useState<User[]>([]);

    // Auto-scroll ref
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen && user) {
            const fetchConnections = async () => {
                const conns = await db.getConnections();
                setConnections(conns);
            };
            fetchConnections();
        }
    }, [isOpen, user]);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, activeConversationId, isOpen]);

    if (!user) return null;

    // Filter connections based on search
    const filteredConnections = connections.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Get active chat user details
    const activeChatUser = connections.find(c => c.id === activeConversationId);
    const activeChatName = activeChatUser ? activeChatUser.name : activeConversationId;

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeConversationId || !localMessage.trim()) return;
        sendMessage(activeConversationId, localMessage);
        setLocalMessage('');
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-2xl hover:scale-110 transition-transform z-50 hover:bg-indigo-700"
            >
                <MessageCircle size={28} />
                {onlineUsers.length > 1 && (
                    <span className="absolute top-0 right-0 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></span>
                )}
            </button>
        );
    }

    return (
        <div className={`fixed z-50 flex flex-col overflow-hidden transition-all bg-white shadow-2xl border border-slate-200 
            ${isMinimized
                ? 'bottom-6 right-6 w-72 h-14 rounded-2xl'
                : 'bottom-0 right-0 w-full h-[100dvh] sm:bottom-6 sm:right-6 sm:w-96 sm:h-[32rem] sm:rounded-2xl'
            }`}>
            {/* Header */}
            <div className="bg-indigo-600 p-4 flex items-center justify-between shrink-0 cursor-pointer" onClick={() => !activeConversationId && setIsMinimized(!isMinimized)}>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <MessageCircle className="text-white" size={20} />
                    </div>
                    <div>
                        <h3 className="font-bold text-white text-sm">Messaging</h3>
                        {!isMinimized && activeConversationId && <span className="text-[10px] text-indigo-200 block">Active Conversation</span>}
                    </div>
                </div>
                <div className="flex items-center gap-2 text-indigo-200">
                    <button onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }} className="hover:text-white"><Minimize2 size={16} /></button>
                    <button onClick={() => setIsOpen(false)} className="hover:text-white"><X size={18} /></button>
                </div>
            </div>

            {!isMinimized && (
                <>
                    {activeConversationId ? (
                        /* Chat Interface */
                        <div className="flex flex-col flex-grow h-full bg-slate-50">
                            <div className="p-3 bg-white border-b border-slate-100 flex items-center gap-2 shadow-sm">
                                <button onClick={() => setActiveConversationId(null)} className="text-xs font-bold text-slate-500 hover:text-indigo-600 px-2">Back</button>
                                <div className="flex flex-col">
                                    <span className="text-sm font-black text-slate-900 truncate">{activeChatName}</span>
                                    {activeChatUser && onlineUsers.includes(activeChatUser.id) && (
                                        <span className="text-[10px] font-bold text-emerald-500">Active now</span>
                                    )}
                                </div>
                            </div>

                            <div className="flex-grow overflow-y-auto p-4 space-y-3">
                                {messages.map((msg, idx) => (
                                    <div key={idx} className={`flex ${msg.sender === user.id ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm font-medium shadow-sm ${msg.sender === user.id
                                            ? 'bg-indigo-600 text-white rounded-tr-none'
                                            : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none'
                                            }`}>
                                            {msg.content}
                                        </div>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>

                            <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-100 flex gap-2">
                                <input
                                    className="flex-grow bg-slate-100 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                                    placeholder="Type a message..."
                                    value={localMessage}
                                    onChange={e => setLocalMessage(e.target.value)}
                                />
                                <button type="submit" className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors">
                                    <Send size={18} />
                                </button>
                            </form>
                        </div>
                    ) : (
                        /* Connected Users List */
                        <div className="flex-grow overflow-y-auto p-2 bg-white">
                            <div className="p-3">
                                <input
                                    placeholder="Search connections..."
                                    className="w-full bg-slate-100 rounded-xl px-4 py-2 text-xs font-bold outline-none border-transparent focus:border-indigo-200 focus:bg-white border transition-all"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1">
                                {filteredConnections.length === 0 ? (
                                    <div className="text-center py-8 text-slate-400 text-xs italic">
                                        {searchTerm ? 'No matching connections' : 'No connections yet. Go to Network to connect!'}
                                    </div>
                                ) : (
                                    filteredConnections.map(conn => {
                                        const isOnline = onlineUsers.includes(conn.id);
                                        return (
                                            <div
                                                key={conn.id}
                                                onClick={() => setActiveConversationId(conn.id)}
                                                className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors mx-2 group"
                                            >
                                                <div className="relative">
                                                    <img src={conn.avatar} className="w-10 h-10 rounded-full object-cover border border-slate-100 group-hover:border-indigo-200 transition-colors" alt={conn.name} />
                                                    {isOnline && (
                                                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-800">{conn.name}</p>
                                                    <p className={`text-[10px] font-bold ${isOnline ? 'text-emerald-600' : 'text-slate-400'}`}>
                                                        {isOnline ? 'Active now' : 'Offline'}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ChatWidget;
