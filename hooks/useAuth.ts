import { create } from 'zustand';
import Cookies from 'js-cookie';
import api from '@/lib/api';

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'member';
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (userData: User, token: string) => void;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,
  
  login: (user, token) => {
    Cookies.set('token', token, { expires: 30 });
    Cookies.set('user', JSON.stringify(user), { expires: 30 });
    set({ user, token, isLoading: false });
  },
  
  logout: () => {
    Cookies.remove('token');
    Cookies.remove('user');
    set({ user: null, token: null, isLoading: false });
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  },
  
  checkAuth: async () => {
    try {
      const token = Cookies.get('token');
      if (!token) {
        set({ user: null, token: null, isLoading: false });
        return;
      }

      const res = await api.get('/auth/me');
      set({ user: res.data.data, token, isLoading: false });
    } catch (error) {
      console.error('Auth check failed:', error);
      Cookies.remove('token');
      Cookies.remove('user');
      set({ user: null, token: null, isLoading: false });
    }
  }
}));
