import { useContext } from 'react';
import { useAuthStore } from '../shared/store/useAuthStore';

export function useModules() {
  const user = useAuthStore(state => state.user);
  return {
    isEnabled: (key) => (user?.modules || []).includes(key),
    plan: user?.subscription?.plan_key || 'free',
    isExpired: user?.subscription?.status === 'expired',
    modules: user?.modules || [],
    subscription: user?.subscription || null
  };
}
