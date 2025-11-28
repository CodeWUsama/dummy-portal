"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/lib/types';
import { usersStorage, currentUserStorage } from '@/lib/storage';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isManager: boolean;
  isEngineer: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateCurrentUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Load current user from storage on mount
    const currentUser = currentUserStorage.get();
    setUser(currentUser);
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const users = usersStorage.getAll();
    const foundUser = users.find(
      (u) => u.email === email && u.password_hash === password && u.status === 'active'
    );

    if (foundUser) {
      // Update last login
      const updatedUser = {
        ...foundUser,
        last_login_date: new Date().toISOString(),
      };
      usersStorage.update(foundUser.user_id, { last_login_date: updatedUser.last_login_date });
      
      setUser(updatedUser);
      currentUserStorage.set(updatedUser);
      return { success: true };
    }

    return { success: false, error: 'Invalid email or password' };
  };

  const logout = () => {
    setUser(null);
    currentUserStorage.clear();
    router.push('/login');
  };

  const updateCurrentUser = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      currentUserStorage.set(updatedUser);
      usersStorage.update(user.user_id, updates);
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isManager: user?.role === 'manager',
    isEngineer: user?.role === 'engineer',
    login,
    logout,
    updateCurrentUser,
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-purple-600"></div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
