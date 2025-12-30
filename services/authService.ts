
import { User } from '../types';
import { supabase } from './supabase';

const AUTH_USER_KEY = 'leadflow_auth_user';

export const authService = {
  login: async (email: string, password: string): Promise<User | null> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      console.error('Erro no login:', error?.message);
      return null;
    }
    
    const user: User = {
      id: data.user.id,
      email: data.user.email || '',
      name: data.user.user_metadata.name || 'Consultor'
    };
    
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    return user;
  },

  register: async (name: string, email: string, password: string): Promise<User> => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name,
        },
      },
    });

    if (error || !data.user) {
      throw new Error(error?.message || 'Erro ao criar conta profissional.');
    }

    // A trigger no banco criará o registro na tabela public.users automaticamente
    const newUser: User = {
      id: data.user.id,
      email: data.user.email || '',
      name: name
    };
    
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(newUser));
    return newUser;
  },

  logout: async () => {
    try {
      await supabase.auth.signOut();
    } finally {
      localStorage.removeItem(AUTH_USER_KEY);
    }
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(AUTH_USER_KEY);
    if (!data) return null;
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  }
};
