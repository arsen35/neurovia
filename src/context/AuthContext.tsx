import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { initProfileCredits } from '../lib/credits';
import { getDemoUser, setDemoUser, clearDemoUser, isDemoMode, createDemoUser } from '../lib/demoAuth';
import type { AuthUser } from '@supabase/supabase-js';

interface User {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isDemo: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  demoSignIn: (email: string, name: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const mapDemoUser = (demo: import('../lib/demoAuth').DemoUser): User => ({
  id: demo.id,
  email: demo.email,
  name: demo.name,
});

const mapAuthUser = (authUser: AuthUser): User => ({
  id: authUser.id,
  email: authUser.email || '',
  name: authUser.user_metadata?.name || authUser.email?.split('@')[0],
  avatar: authUser.user_metadata?.avatar_url,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  // Check auth state on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // First check demo mode
        const demo = getDemoUser();
        if (demo) {
          setUser(mapDemoUser(demo));
          setIsDemo(true);
          setIsLoading(false);
          return;
        }

        // Then check Supabase session
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) {
          mapAuthUser(data.session.user);
        }
      } catch (err) {
        console.error('Auth check failed:', err);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();

    // Subscribe to auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(mapAuthUser(session.user));
        setIsDemo(false);
        clearDemoUser();
      } else if (!isDemoMode()) {
        setUser(null);
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      if (data.user) {
        setUser(mapAuthUser(data.user));
        setIsDemo(false);
        clearDemoUser();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
        },
      });
      if (error) throw error;
      if (data.user) {
        setUser(mapAuthUser(data.user));
        setIsDemo(false);
        clearDemoUser();
        await initProfileCredits(data.user.id);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      if (isDemo) {
        clearDemoUser();
        setUser(null);
        setIsDemo(false);
      } else {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const demoSignIn = (email: string, name: string) => {
    const demo = createDemoUser(email, name);
    setUser(mapDemoUser(demo));
    setIsDemo(true);
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isDemo,
        signIn,
        signUp,
        signOut,
        resetPassword,
        demoSignIn,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
