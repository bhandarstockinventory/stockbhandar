import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import { customerActions } from '../../../api/client';
import { getCustomers, createCustomer as createCustomerLocal, upsertCustomers } from '../../../db/customerQueries';
import { enqueueAction } from '../../../services/syncService';

/**
 * useCustomers — Manages customer state for the POS billing screen.
 *
 * Handles: loading customers (offline-first), creating new customers,
 * customer selection, search/filter, and modal state.
 */
export default function useCustomers() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [isCreatingCustomer, setIsCreatingCustomer] = useState(false);

  // ─── Load Customers (SQLite first, then sync from API) ───
  const loadCustomers = useCallback(async () => {
    // Local first
    try {
      const local = await getCustomers();
      if (local.length > 0) setCustomers(local);
    } catch {}
    // Then sync from API
    try {
      const res = await customerActions.getAll();
      setCustomers(res.data);
      upsertCustomers(res.data).catch(() => {});
    } catch {}
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  // ─── Filtered Customers ───
  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
    (c.phone && c.phone.includes(customerSearch))
  );

  // ─── Create Customer ───
  const handleCreateCustomer = useCallback(async () => {
    if (!newCustomerName.trim()) {
      Alert.alert('Required', 'Please enter a customer name');
      return false;
    }
    try {
      const localCustomer = await createCustomerLocal({
        name: newCustomerName.trim(),
        phone: newCustomerPhone.trim() || null,
      });
      await enqueueAction('create_customer', localCustomer);
      setCustomers(prev => [...prev, localCustomer]);
      setSelectedCustomer(localCustomer);
      setIsCreatingCustomer(false);
      setShowCustomerModal(false);
      setNewCustomerName('');
      setNewCustomerPhone('');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return true;
    } catch (e) {
      console.error('Create customer error:', e);
      Alert.alert('Error', 'Failed to create customer');
      return false;
    }
  }, [newCustomerName, newCustomerPhone]);

  // ─── Select Customer ───
  const selectCustomer = useCallback((customer) => {
    setSelectedCustomer(customer);
    setShowCustomerModal(false);
  }, []);

  // ─── Clear Selected Customer ───
  const clearSelectedCustomer = useCallback(() => {
    setSelectedCustomer(null);
  }, []);

  // ─── Open/Close Modal ───
  const openCustomerModal = useCallback(() => {
    setShowCustomerModal(true);
  }, []);

  const closeCustomerModal = useCallback(() => {
    setShowCustomerModal(false);
    setIsCreatingCustomer(false);
  }, []);

  return {
    customers,
    filteredCustomers,
    selectedCustomer,
    showCustomerModal,
    customerSearch,
    setCustomerSearch,
    newCustomerName,
    setNewCustomerName,
    newCustomerPhone,
    setNewCustomerPhone,
    isCreatingCustomer,
    setIsCreatingCustomer,

    selectCustomer,
    clearSelectedCustomer,
    handleCreateCustomer,
    openCustomerModal,
    closeCustomerModal,
  };
}
