import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import io, { Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { db } from '../db';
import { Message } from '../types';

interface SocketContextType {
    socket: Socket | null;
    onlineUsers: string[];
    messages: Message[];
    sendMessage: (receiverId: string, content: string) => void;
    activeConversationId: string | null;
    setActiveConversationId: (id: string | null) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const useSocket = () => {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error('useSocket must be used within a SocketProvider');
    }
    return context;
};

export const SocketProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [socket, setSocket] = useState<Socket | null>(null);
    const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
    const [messages, setMessages] = useState<Message[]>([]); // Current conversation messages
    const [activeConversationId, setActiveConversationId] = useState<string | null>(null);

    const activeConversationIdRef = React.useRef(activeConversationId);

    useEffect(() => {
        activeConversationIdRef.current = activeConversationId;
    }, [activeConversationId]);

    useEffect(() => {
        if (user) {

            const newSocket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
            setSocket(newSocket);

            newSocket.on('connect', () => {

                newSocket.emit('join', user.id);
            });

            newSocket.on('onlineUsers', (users: string[]) => {

                setOnlineUsers(users);
            });

            newSocket.on('receiveMessage', (message: any) => {

                const currentActiveId = activeConversationIdRef.current;

                // If the message contributes to the current conversation
                if (currentActiveId && (message.sender === currentActiveId || message.receiver === currentActiveId)) {
                    setMessages(prev => [...prev, { ...message, id: message._id, timestamp: new Date(message.createdAt).getTime() }]);
                }
            });

            return () => {

                newSocket.disconnect();
            };
        } else {
            if (socket) socket.disconnect();
            setSocket(null);
        }
    }, [user]); // Removed activeConversationId to prevent reconnection loops

    // Fetch messages when active conversation changes
    useEffect(() => {
        if (activeConversationId && user) {
            const fetchHistory = async () => {
                try {
                    const res = await fetch(`${import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'}/api/messages/${activeConversationId}`, {
                        headers: { 'x-auth-token': localStorage.getItem('token') || '' }
                    });
                    const data = await res.json();
                    setMessages(data.map((m: any) => ({ ...m, id: m._id, timestamp: new Date(m.createdAt).getTime() })));
                } catch (err) {
                    console.error("Failed to fetch messages", err);
                }
            };
            fetchHistory();
        }
    }, [activeConversationId, user]);

    const sendMessage = (receiverId: string, content: string) => {
        if (socket && user) {
            socket.emit('sendMessage', {
                sender: user.id,
                receiver: receiverId,
                content
            });
        }
    };

    return (
        <SocketContext.Provider value={{ socket, onlineUsers, messages, sendMessage, activeConversationId, setActiveConversationId }}>
            {children}
        </SocketContext.Provider>
    );
};
