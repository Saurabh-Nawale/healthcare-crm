import { create } from 'zustand';

type Role = 'SUPER_ADMIN' | 'ADMIN' | 'DOCTOR' | 'PROVIDER' | 'NURSE' | 'FRONT_DESK' | 'BILLING' | 'CARE_COORDINATOR' | 'PATIENT';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
}

interface AuthState {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  login: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },
  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    set({ user: null });
  },
}));
