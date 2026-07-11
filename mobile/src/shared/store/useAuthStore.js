import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authActions } from '../../api/client';
import { triggerImmediateSync, resetSyncAuth } from '../../services/syncService';

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isLoading: true,
  error: null,

  bootstrapAsync: async () => {
    try {
      const storedToken = await AsyncStorage.getItem('userToken');
      const storedUser = await AsyncStorage.getItem('userData');
      
      if (storedToken && storedUser) {
        set({ token: storedToken, user: JSON.parse(storedUser) });
      }
    } catch (e) {
      console.error('Failed to restore authentication state:', e);
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (phone, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authActions.login(phone, password);
      const { token: newToken, user: userData } = response.data;
      
      await AsyncStorage.setItem('userToken', newToken);
      await AsyncStorage.setItem('userData', JSON.stringify(userData));
      
      set({ token: newToken, user: userData, isLoading: false });

      // Reset sync auth and immediately pull remote data
      resetSyncAuth();
      triggerImmediateSync().catch(() => {});

      return true;
    } catch (err) {
      console.error('Login failed:', err.response?.data || err.message);
      set({ error: err.response?.data?.error || 'Login failed', isLoading: false });
      return false;
    }
  },

  register: async (businessName, name, phone, password, gstNumber) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authActions.register({ businessName, name, phone, password, gstNumber });
      const { token: newToken, user: userData } = response.data;
      
      await AsyncStorage.setItem('userToken', newToken);
      await AsyncStorage.setItem('userData', JSON.stringify(userData));
      
      set({ token: newToken, user: userData, isLoading: false });
      resetSyncAuth();
      triggerImmediateSync().catch(() => {});
      return true;
    } catch (err) {
      console.error('Register failed:', err.response?.data || err.message);
      set({ error: err.response?.data?.error || 'Registration failed', isLoading: false });
      return false;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('userData');
      set({ token: null, user: null, isLoading: false });
    } catch (e) {
      console.error('Failed to clear auth state:', e);
      set({ isLoading: false });
    }
  }
}));
