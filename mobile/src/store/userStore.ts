/**
 * userStore.ts
 * Zustand store for user profile, settings, and emergency contacts.
 */
import { create } from 'zustand';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  age: number;
  weightKg: number;
  heightCm: number;
  token: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  email: string;
  relationship: string;
}

interface UserStore {
  profile: UserProfile | null;
  contacts: EmergencyContact[];
  theme: 'dark' | 'light';
  isAuthenticated: boolean;

  setProfile: (profile: UserProfile) => void;
  setContacts: (contacts: EmergencyContact[]) => void;
  addContact: (contact: EmergencyContact) => void;
  removeContact: (id: string) => void;
  toggleTheme: () => void;
  logout: () => void;
}

export const useUserStore = create<UserStore>((set) => ({
  profile: null,
  contacts: [],
  theme: 'dark',
  isAuthenticated: false,

  setProfile: (profile) => set({ profile, isAuthenticated: true }),
  setContacts: (contacts) => set({ contacts }),
  addContact: (contact) =>
    set((state) => ({ contacts: [...state.contacts, contact] })),
  removeContact: (id) =>
    set((state) => ({ contacts: state.contacts.filter((c) => c.id !== id) })),
  toggleTheme: () =>
    set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
  logout: () => set({ profile: null, isAuthenticated: false }),
}));
