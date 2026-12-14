import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { Profile } from '../types';
import type { User } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  isAdmin: boolean;
  isLoading: boolean;
  profileError: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>();
  const [lookup, setLookup] = useState<{ userId: string; profile: Profile | null; failed: boolean }>();
  const userId = user?.id;

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) {
      setLookup(undefined);
      return;
    }
    const controller = new AbortController();
    void supabase.from('profiles').select('*').eq('id', userId).abortSignal(controller.signal).maybeSingle()
      .then(({ data, error }) => {
        if (!controller.signal.aborted) setLookup({ userId, profile: data, failed: Boolean(error) });
      });
    return () => controller.abort();
  }, [userId]);

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    return { error: error?.message ?? null };
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  const current = userId && lookup?.userId === userId ? lookup : undefined;
  const profile = current?.profile ?? null;
  const isLoading = user === undefined || Boolean(userId && !current);

  return (
    <AuthContext.Provider value={{
      user: user ?? null, profile, isAdmin: profile?.role === 'admin', isLoading,
      profileError: current?.failed ?? false, signIn, signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
