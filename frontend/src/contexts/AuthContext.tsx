'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import Cookies from 'js-cookie';
import { User } from '@/types';
import { authService } from '@/lib/auth';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, name: string) => Promise<void>;
    logout: () => void;
    isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = Cookies.get('accessToken');
        if (token) {
            authService
                .getProfile()
                .then(setUser)
                .catch(() => {
                    Cookies.remove('accessToken');
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email: string, password: string) => {
        const response = await authService.login(email, password);
        Cookies.set('accessToken', response.accessToken, { expires: 7 });
        setUser(response.user);
    };

    const register = async (email: string, password: string, name: string) => {
        const response = await authService.register(email, password, name);
        Cookies.set('accessToken', response.accessToken, { expires: 7 });
        setUser(response.user);
    };

    const logout = () => {
        Cookies.remove('accessToken');
        setUser(null);
        window.location.href = '/login';
    };

    const isAdmin = user?.role === 'ADMIN';

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
