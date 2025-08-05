import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';

interface User {
  id: string;
  login: string;
  email: string;
  isAdmin?: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (login: string, password: string) => Promise<boolean>;
  register: (login: string, password: string, email: string) => Promise<boolean>;
  logout: () => void;
  resetPassword: (email: string) => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);

  // Load user from localStorage on app start
  useEffect(() => {
    // Check for existing Supabase session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setSupabaseUser(session.user);
        setUser({
          id: session.user.id,
          login: session.user.user_metadata?.login || session.user.email?.split('@')[0] || 'user',
          email: session.user.email || '',
          isAdmin: session.user.email === 'admin@uzkiss.com'
        });
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setSupabaseUser(session.user);
          setUser({
            id: session.user.id,
            login: session.user.user_metadata?.login || session.user.email?.split('@')[0] || 'user',
            email: session.user.email || '',
            isAdmin: session.user.email === 'admin@uzkiss.com'
          });
        } else {
          setSupabaseUser(null);
          setUser(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const login = async (login: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      // Handle hardcoded admin login
      if (login === 'admin@uzkiss.com' && password === 'admin123') {
        const adminUser = {
          id: 'admin-user-id',
          login: 'admin',
          email: 'admin@uzkiss.com',
          isAdmin: true
        };
        setUser(adminUser);
        setIsLoading(false);
        return true;
      }

      // Try to sign in with email/password
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: login,
        password: password,
      });

      if (signInError) {
        setError('Неверный логин или пароль');
        setIsLoading(false);
        return false;
      }

      if (data.user) {
        setSupabaseUser(data.user);
        const userData = {
          id: data.user.id,
          login: data.user.user_metadata?.login || data.user.email?.split('@')[0] || 'user',
          email: data.user.email || '',
          isAdmin: data.user.email === 'admin@uzkiss.com'
        };
        setUser(userData);
      } else {
        setError('Неверный логин или пароль');
      }

      setIsLoading(false);
      return true;
    } catch (err) {
      setError('Произошла ошибка при входе');
      setIsLoading(false);
      return false;
    }
  };

  const register = async (login: string, password: string, email: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      // Sign up with Supabase
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            login: login
          }
        }
      });

      if (signUpError) {
        setError(signUpError.message === 'User already registered' 
          ? 'Пользователь с таким email уже существует'
          : 'Произошла ошибка при регистрации');
        setIsLoading(false);
        return false;
      }

      if (data.user) {
        setSupabaseUser(data.user);
        const userData = {
          id: data.user.id,
          login: login,
          email: email,
          isAdmin: email === 'admin@uzkiss.com'
        };
        setUser(userData);
      }
      
      setIsLoading(false);
      return true;
    } catch (err) {
      setError('Произошла ошибка при регистрации');
      setIsLoading(false);
      return false;
    }
  };

  const logout = () => {
    supabase.auth.signOut();
    setUser(null);
    setSupabaseUser(null);
  };

  const resetPassword = async (email: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email);
      
      if (resetError) {
        setError('Пользователь с таким email не найден');
        setIsLoading(false);
        return false;
      }
      
      alert('Инструкции по восстановлению пароля отправлены на ваш email.');
      setIsLoading(false);
      return true;
    } catch (err) {
      setError('Произошла ошибка при восстановлении пароля');
      setIsLoading(false);
      return false;
    }
  };

  const value = {
    user,
    supabaseUser,
    login,
    register,
    logout,
    resetPassword,
    isLoading,
    error
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};