import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sessionActions, reportActions } from '../../../api/client';

/**
 * useSession — Manages POS session (register) state.
 *
 * Handles: loading active session, closing register, session summary,
 * cash/card closing counts, and daily sale download.
 */
export default function useSession(navigation) {
  const [activeSession, setActiveSession] = useState(null);
  const [closingCash, setClosingCash] = useState('');
  const [closingCardCount, setClosingCardCount] = useState('');
  const [closingNote, setClosingNote] = useState('');
  const [sessionSummary, setSessionSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // ─── Load Session (API → fallback to cache) ───
  const loadSession = useCallback(async () => {
    try {
      const res = await sessionActions.getActive();
      setActiveSession(res.data);
      AsyncStorage.setItem('cachedSession', JSON.stringify(res.data)).catch(() => {});
    } catch {
      try {
        const cached = await AsyncStorage.getItem('cachedSession');
        if (cached) setActiveSession(JSON.parse(cached));
      } catch {}
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  // ─── Open Closing View ───
  const handleOpenClosingView = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await sessionActions.getSummary();
      setSessionSummary(data);
      setClosingCash(data.expectedCash.toFixed(2));
      setClosingCardCount(data.cardTotal.toFixed(2));
      return true; // signals caller to switch to 'closing' step
    } catch {
      Alert.alert('Error', 'Could not fetch session summary.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ─── Refresh Summary ───
  const refreshSummary = useCallback(async () => {
    try {
      const { data } = await sessionActions.getSummary();
      setSessionSummary(data);
    } catch {}
  }, []);

  // ─── Close Session ───
  const handleCloseSession = useCallback(async () => {
    if (!activeSession) return;
    try {
      setIsLoading(true);
      const amount = parseFloat(closingCash) || 0;
      await sessionActions.close(activeSession.id, amount, closingNote);
      return true; // signals caller to navigate away
    } catch (error) {
      Alert.alert('Error', error.response?.data?.error || 'Failed to close register.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [activeSession, closingCash, closingNote]);

  // ─── Daily Sale Download ───
  const getDailySaleUrl = useCallback(async () => {
    if (!activeSession) return null;
    const token = await AsyncStorage.getItem('userToken');
    const url = reportActions.getDailySaleUrl(activeSession.id);
    return token ? `${url}&token=${token}` : url;
  }, [activeSession]);

  return {
    activeSession,
    closingCash,
    setClosingCash,
    closingCardCount,
    setClosingCardCount,
    closingNote,
    setClosingNote,
    sessionSummary,
    isLoading,
    setIsLoading,

    loadSession,
    handleOpenClosingView,
    refreshSummary,
    handleCloseSession,
    getDailySaleUrl,
  };
}
