import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { db } from '../db';
import { User } from '../types';

interface AuthContextType {
    user: User | null;
    login: (email: string, pass: string) => Promise<boolean>;
    register: (userData: Omit<User, 'id'>) => Promise<void>;
    logout: () => void;
    refreshUser: () => Promise<void>;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used within an AuthProvider");
    return context;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchUser = async () => {
        const authUser = await db.getCurrentUser();
        setCurrentUser(authUser);
        setLoading(false);
    };

    useEffect(() => {
        db.init();
        fetchUser();
    }, []);

    const login = async (email: string, pass: string) => {
        const data = await db.login(email, pass);
        if (data && data.user) {
            setCurrentUser(data.user);
            return true;
        }
        return false;
    };

    const register = async (userData: Omit<User, 'id'>) => {
        const data = await db.register(userData);
        if (data && data.user) {
            setCurrentUser(data.user);
        }
    };

    const logout = () => {
        db.logout();
        setCurrentUser(null);
    };

    const refreshUser = async () => {
        const authUser = await db.getCurrentUser();
        setCurrentUser(authUser);
    };

    return (
        <AuthContext.Provider value={{ user: currentUser, login, register, logout, refreshUser, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
