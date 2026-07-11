import React, { useState, useRef, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, Pressable, KeyboardAvoidingView, Platform, Alert, Animated, useWindowDimensions, ScrollView, Linking } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { settingsActions } from '../../api/client';
import { createSale } from '../../db/saleQueries';
import { enqueueAction } from '../../services/syncService';
import { useTheme } from '../../context/ThemeContext';

// ─── Extracted Hooks ───
import useCart from './hooks/useCart';
import useSession from './hooks/useSession';
import useCustomers from './hooks/useCustomers';
import useProducts from './hooks/useProducts';
import useLocalPOSSettings from './hooks/useLocalPOSSettings';
import usePOSSettings from './hooks/usePOSSettings';

// ─── Extracted Components ───
import SearchBar from './components/SearchBar';
import CategoryPills from './components/CategoryPills';
import PaymentMethodSelector from './components/PaymentMethodSelector';
import CartSummary from './components/CartSummary';
import ClosingRegisterView from './components/ClosingRegisterView';
import CustomerModal from './components/CustomerModal';
import FloatingCartBar from './components/FloatingCartBar';
import CartItem from './CartItem';
import Numpad from './Numpad';
import LoadingOverlay from '../../shared/ui/LoadingOverlay';
import SaleSuccessScreen from './SaleSuccessScreen';
import ProductTile from '../inventory/ProductTile';
import CoinNotesModal from './CoinNotesModal';
import CashInOutModal from './CashInOutModal';
import DiscountModal from './components/DiscountModal';
import SuspendedBillsModal from './components/SuspendedBillsModal';
import OrderNoteModal from './components/OrderNoteModal';


// ─── Utilities ───
import { formatCurrency, focusInput, generateQuickCashSuggestions } from './utils/cartHelpers';


export default function BillingScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  // ─── View State ───
  const [mobileView, setMobileView] = useState('catalog'); // 'catalog' | 'cart'
  const [checkoutStep, setCheckoutStep] = useState('register'); // 'register' | 'payment' | 'success' | 'closing'
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [lastSaleData, setLastSaleData] = useState(null);
  const [businessInfo, setBusinessInfo] = useState({});
  const [useHardwareScanner, setUseHardwareScanner] = useState(false);
  const [showCoinNotes, setShowCoinNotes] = useState(false);
  const [showCashIO, setShowCashIO] = useState(false);
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [showSuspendedModal, setShowSuspendedModal] = useState(false);
  const [cashReceived, setCashReceived] = useState('');
  
  // New State for Order Notes
  const [orderNote, setOrderNote] = useState('');
  const [showNoteModal, setShowNoteModal] = useState(false);

  // ─── Hooks ───
  const { localSettings } = useLocalPOSSettings();
  const { settings } = usePOSSettings();
  const cart = useCart();  // TODO: pass customUnits from product settings when loaded
  const cartSubtotal = useMemo(() => {
    return cart.cart.reduce((sum, item) => sum + (item._localTotal || 0), 0);
  }, [cart.cart]);

  const session = useSession(navigation);
  const customers = useCustomers();
  const products = useProducts();

  const inputRef = useRef(null);
  const headerFade = useRef(new Animated.Value(0)).current;

  // ─── Init ───
  useEffect(() => {
    // Load business info for receipts
    settingsActions.getBusiness()
      .then(res => {
        setBusinessInfo(res.data);
        AsyncStorage.setItem('cachedBusinessInfo', JSON.stringify(res.data)).catch(() => {});
      })
      .catch(async () => {
        try {
          const cached = await AsyncStorage.getItem('cachedBusinessInfo');
          if (cached) setBusinessInfo(JSON.parse(cached));
        } catch {}
      });

    // Load scanner preference
    AsyncStorage.getItem('useHardwareScanner')
      .then(val => { if (val !== null) setUseHardwareScanner(val === 'true'); })
      .catch(() => {});

    const timer = setTimeout(() => inputRef.current?.focus(), 100);
    Animated.timing(headerFade, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    return () => clearTimeout(timer);
  }, []);

  // Sync default payment when loaded
  useEffect(() => {
    if (localSettings.pos_default_payment && checkoutStep === 'register' && cart.cart.length === 0) {
      setPaymentMethod(localSettings.pos_default_payment);
    }
  }, [localSettings.pos_default_payment, cart.cart.length, checkoutStep]);

  // ─── Auto-focus for hardware scanner ───
  useEffect(() => {
    if (!useHardwareScanner) return;
    const focusInterval = setInterval(() => {
      if (!customers.showCustomerModal && !showCoinNotes && !showCashIO && checkoutStep === 'register') {
        inputRef.current?.focus();
      }
    }, 1500);
    return () => clearInterval(focusInterval);
  }, [useHardwareScanner, customers.showCustomerModal, showCoinNotes, showCashIO, checkoutStep]);

  // ─── Keyboard Shortcuts for Desktop/Web ───
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const handleKeyDown = (e) => {
      const activeEl = document.activeElement;
      const isInputFocused = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');

      if (e.key === 'F2') {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === 'F8') {
        e.preventDefault();
        handleGoToPayment();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (checkoutStep === 'payment') {
          setCheckoutStep('register');
        } else {
          products.setBarcodeInput('');
        }
      } else if (!isInputFocused) {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (cart.cart.length > 0) {
            const idx = cart.cart.findIndex(i => i.id === cart.selectedCartLineId);
            const prevIdx = idx > 0 ? idx - 1 : cart.cart.length - 1;
            cart.selectCartLine(cart.cart[prevIdx].id);
          }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (cart.cart.length > 0) {
            const idx = cart.cart.findIndex(i => i.id === cart.selectedCartLineId);
            const nextIdx = idx < cart.cart.length - 1 ? idx + 1 : 0;
            cart.selectCartLine(cart.cart[nextIdx].id);
          }
        } else if (e.key === '+' || e.key === '=') {
          e.preventDefault();
          if (cart.selectedCartLineId) {
            const item = cart.cart.find(i => i.id === cart.selectedCartLineId);
            if (item) cart.updateQuantity(item.id, item.quantity + 1);
          }
        } else if (e.key === '-') {
          e.preventDefault();
          if (cart.selectedCartLineId) {
            const item = cart.cart.find(i => i.id === cart.selectedCartLineId);
            if (item) {
              if (item.quantity > 1) {
                cart.updateQuantity(item.id, item.quantity - 1);
              } else {
                cart.removeItem(item.id);
              }
            }
          }
        } else if (e.key.toLowerCase() === 'q') {
          e.preventDefault();
          cart.handleNumpad('qty');
        } else if (e.key.toLowerCase() === 'd') {
          e.preventDefault();
          cart.handleNumpad('disc');
        } else if (e.key.toLowerCase() === 'p') {
          e.preventDefault();
          cart.handleNumpad('price');
        } else if (e.key === 'Space' || e.code === 'Space') {
          if (checkoutStep === 'payment') {
            e.preventDefault();
            handleCheckout();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [checkoutStep, cart.cart, cart.selectedCartLineId, products.barcodeInput, paymentMethod]);


  // ─── Handlers ───
  const toggleHardwareScanner = async () => {
    const nextVal = !useHardwareScanner;
    setUseHardwareScanner(nextVal);
    await AsyncStorage.setItem('useHardwareScanner', String(nextVal));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    focusInput(inputRef, 150);
  };

  const handleBarcodeSubmit = async () => {
    const product = await products.handleBarcodeSubmit();
    if (product) {
      cart.addToCart(product);
      focusInput(inputRef);
    }
  };

  const handleGoToPayment = () => {
    if (cart.cart.length === 0) {
      Alert.alert('Empty Cart', 'Please add items first.');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    
    // Fast Cash Bypass
    if (localSettings.pos_enable_fast_cash && paymentMethod === 'Cash') {
      setCashReceived(String(cart.grandTotal));
      handleCheckout(cart.grandTotal); // pass exact amount
      return;
    }

    setCashReceived('');
    setCheckoutStep('payment');
  };

  const handleCheckout = async (fastCashAmount = null) => {
    if (paymentMethod === 'Customer Account' && !customers.selectedCustomer) {
      customers.openCustomerModal();
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    session.setIsLoading(true);
    try {
      const distributedItems = cart.distributedCart.map(item => {
        const originalSubtotal = item.quantity * Math.max(0, parseFloat(item.price));
        const netLineTotal = item._netLineTotal;
        const effectiveDiscountPercent = originalSubtotal > 0
          ? parseFloat(((1 - netLineTotal / originalSubtotal) * 100).toFixed(4))
          : 0;

        return {
          ...item,
          discountPercent: effectiveDiscountPercent,
          discount_percent: effectiveDiscountPercent,
        };
      });

      const salePayload = {
        session_id: session.activeSession?.id || null,
        items: distributedItems.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          price: Math.max(0, parseFloat(item.price)),
          unit: item.priceUnit || item.unit || 'pcs',
          input_unit: item.inputUnit || item.unit || 'pcs',
          input_qty: item.quantity,
          discount_percent: item.discount_percent,
        })),
        total: cart.grandTotal,
        payment_type: paymentMethod === 'Customer Account' ? 'Customer Account' : paymentMethod.toLowerCase(),
        customer_id: customers.selectedCustomer?.id || null,
        notes: orderNote || null,
      };

      const result = await createSale(salePayload);
      await enqueueAction('create_sale', result);

      setLastSaleData({
        items: distributedItems,
        total: cart.grandTotal,
        paymentMethod,
        customer: customers.selectedCustomer,
        saleId: result.id || '',
        date: new Date(),
        notes: orderNote || null,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCheckoutStep('success');
      customers.clearSelectedCustomer();
      setOrderNote('');
    } catch (error) {
      console.error('Checkout error:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Checkout Failed', 'Could not complete sale locally.');
    } finally {
      session.setIsLoading(false);
    }
  };

  const handleOpenClosingView = async () => {
    const success = await session.handleOpenClosingView();
    if (success) setCheckoutStep('closing');
  };

  const handleCloseSession = async () => {
    const success = await session.handleCloseSession();
    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Success', 'Register closed accurately!', [
        { text: 'OK', onPress: () => navigation.replace('Home') }
      ]);
    }
  };

  const handleDailySaleDownload = async () => {
    const url = await session.getDailySaleUrl();
    if (url) Linking.openURL(url);
  };

  const handleNumpad = (val) => {
    if (checkoutStep === 'payment') {
      if (paymentMethod !== 'Cash') return;
      if (['qty', 'disc', 'price'].includes(val)) return;

      if (val === 'DEL') {
        setCashReceived(prev => prev.slice(0, -1));
      } else if (val === '+/-') {
        // ignore +/- for payments
      } else if (val.startsWith('+')) {
        const increment = parseFloat(val.substring(1)) || 0;
        setCashReceived(prev => {
          const current = parseFloat(prev) || 0;
          return String(current + increment);
        });
      } else {
        if (val === '.' && cashReceived.includes('.')) return;
        setCashReceived(prev => prev + val);
      }
      return;
    }
    cart.handleNumpad(val);
  };


  const handleHoldCart = () => {
    if (cart.cart.length === 0) {
      Alert.alert('Empty Cart', 'Cannot hold an empty cart.');
      return;
    }
    const success = cart.suspendCurrentCart(customers.selectedCustomer, customers.selectedCustomer ? `Order for ${customers.selectedCustomer.name}` : '');
    if (success) {
      customers.clearSelectedCustomer();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Held Successfully', 'Active cart put on hold.');
    }
  };

  const handleRetrieveCart = (suspendedCartId) => {
    const retrieved = cart.retrieveSuspendedCart(suspendedCartId);
    if (retrieved) {
      if (retrieved.customer) {
        customers.selectCustomer(retrieved.customer);
      } else {
        customers.clearSelectedCustomer();
      }
      setShowSuspendedModal(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (!isDesktop) setMobileView('cart');
    }
  };


  const handleNewSale = () => {
    cart.clearCart();
    setLastSaleData(null);
    setCashReceived('');
    setCheckoutStep('register');
    if (!isDesktop) setMobileView('catalog');
  };


  // ─── Mobile Catalog View ───
  const renderMobileCatalog = () => (
    <View style={{ flex: 1, backgroundColor: theme.colors.surface }}>
      <SearchBar
        inputRef={inputRef}
        barcodeInput={products.barcodeInput}
        onChangeText={products.setBarcodeInput}
        onSubmitEditing={handleBarcodeSubmit}
        useHardwareScanner={useHardwareScanner}
        onToggleScanner={toggleHardwareScanner}
        compact
        headerFade={headerFade}
      />
      <CategoryPills
        categories={products.categories}
        selectedCategory={products.selectedCategory}
        onSelect={products.setSelectedCategory}
      />

      {/* Column header */}
      <View style={styles.mobileListHeader}>
        <Text style={styles.mobileListHeaderText}>Product</Text>
        <Text style={[styles.mobileListHeaderText, { marginRight: 60 }]}>Status</Text>
        <Text style={[styles.mobileListHeaderText, { textAlign: 'right', minWidth: 70 }]}>Inventory</Text>
      </View>

      <FlashList
        estimatedItemSize={80}
        data={products.filteredProducts}
        keyExtractor={p => p.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
        renderItem={({ item: p }) => {
          const qtyInCart = cart.cart.find(item => item.id === p.id)?.quantity || 0;
          return <ProductTile key={p.id} product={p} cartQty={qtyInCart} onPress={cart.addToCart} />;
        }}
        ListEmptyComponent={
          <View style={styles.emptyCatalogContainer}>
            <Feather name="package" size={48} color={theme.colors.textMuted} style={{ marginBottom: 12 }} />
            <Text style={styles.emptyText}>No products found</Text>
          </View>
        }
      />

      <FloatingCartBar cart={cart.cart} grandTotal={cart.grandTotal} onPress={() => setMobileView('cart')} />

      <Pressable style={styles.mobileCloseRegBtn} onPress={handleOpenClosingView}>
        <Feather name="log-out" size={14} color={theme.colors.critical} />
        <Text style={styles.mobileCloseRegText}>Close Register</Text>
      </Pressable>
    </View>
  );

  // ─── Mobile Cart View ───
  const renderMobileCart = () => (
    <View style={{ flex: 1 }}>
      <View style={styles.mobileCartHeader}>
        <Pressable onPress={() => setMobileView('catalog')} style={styles.mobileCartBackBtn}>
          <Feather name="arrow-left" size={20} color={theme.colors.text} />
          <Text style={styles.mobileCartBackText}>Back</Text>
        </Pressable>
        <Text style={styles.mobileCartTitle}>Cart ({cart.cart.length})</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {cart.cart.length > 0 && (
            <Pressable onPress={handleHoldCart} hitSlop={8}>
              <Feather name="pause" size={20} color={theme.colors.warning} />
            </Pressable>
          )}
          <Pressable onPress={() => setShowSuspendedModal(true)} hitSlop={8} style={{ position: 'relative' }}>
            <Feather name="folder" size={20} color={theme.colors.primary} />
            {cart.suspendedCarts.length > 0 && (
              <View style={styles.mobileBadge}>
                <Text style={styles.mobileBadgeText}>{cart.suspendedCarts.length}</Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>


      <View style={{ flex: 1 }}>
        {cart.cart.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Feather name="shopping-cart" size={48} color={theme.colors.textMuted} style={{ marginBottom: 12 }} />
            <Text style={styles.emptyText}>Cart is empty</Text>
          </View>
        ) : (
          <FlashList
            estimatedItemSize={80}
            data={cart.cart}
            keyExtractor={item => item.id.toString()}
            contentContainerStyle={{ padding: 12, paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) => (
              <CartItem
                item={{ ...item, index: index + 1 }}
                isSelected={item.id === cart.selectedCartLineId}
                onSelect={() => cart.selectCartLine(item.id)}
                onUpdateQuantity={(qty) => cart.updateQuantity(item.id, qty)}
                onRemove={() => cart.removeItem(item.id)}
                onChangeUnit={cart.changeInputUnit}
                onQuickAmount={cart.setQuickAmount}
                numpadMode={cart.numpadMode}
              />

            )}
          />
        )}
      </View>

      <CartSummary
        grandTotal={cart.grandTotal}
        numpadMode={cart.numpadMode}
        onNumpad={handleNumpad}
        onPayment={handleGoToPayment}
        onCustomerPress={customers.openCustomerModal}
        selectedCustomer={customers.selectedCustomer}
        checkoutStep={checkoutStep}
        selectedItem={cart.cart.find(i => i.id === cart.selectedCartLineId) || null}
        onQuickAmount={cart.setQuickAmount}
        cartDiscount={cart.cartDiscount}
        onDiscountPress={() => setShowDiscountModal(true)}
        cartSubtotal={cartSubtotal}
        localSettings={localSettings}
        onNotePress={() => setShowNoteModal(true)}
        onReprintLast={() => setCheckoutStep('success')}
        lastSaleExists={!!lastSaleData}
      />

    </View>
  );

  // ─── Desktop Left Pane (Cart + Controls) ───
  const renderLeftPane = () => (
    <View style={isDesktop ? styles.desktopLeftPane : styles.mobileContainer}>
      {checkoutStep === 'register' ? (
        <>
          <View style={styles.cartContainer}>
            {cart.cart.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Feather name="shopping-cart" size={48} color={theme.colors.textMuted} style={{ marginBottom: 12 }} />
                <Text style={styles.emptyText}>Register is empty</Text>
              </View>
            ) : (
              <FlashList
                estimatedItemSize={80}
                data={cart.cart}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={{ padding: 12, paddingBottom: 20 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item, index }) => (
                  <CartItem
                    item={{ ...item, index: index + 1 }}
                    isSelected={item.id === cart.selectedCartLineId}
                    onSelect={() => cart.selectCartLine(item.id)}
                    onUpdateQuantity={(qty) => cart.updateQuantity(item.id, qty)}
                    onRemove={() => cart.removeItem(item.id)}
                    onChangeUnit={cart.changeInputUnit}
                    onQuickAmount={cart.setQuickAmount}
                    numpadMode={cart.numpadMode}
                  />

                )}
              />
            )}
          </View>

          <CartSummary
            grandTotal={cart.grandTotal}
            numpadMode={cart.numpadMode}
            onNumpad={handleNumpad}
            onPayment={handleGoToPayment}
            onCustomerPress={customers.openCustomerModal}
            selectedCustomer={customers.selectedCustomer}
            checkoutStep={checkoutStep}
            selectedItem={cart.cart.find(i => i.id === cart.selectedCartLineId) || null}
            onQuickAmount={cart.setQuickAmount}
            cartDiscount={cart.cartDiscount}
            onDiscountPress={() => setShowDiscountModal(true)}
            cartSubtotal={cartSubtotal}
            localSettings={localSettings}
            onNotePress={() => setShowNoteModal(true)}
            onReprintLast={() => setCheckoutStep('success')}
            lastSaleExists={!!lastSaleData}
          />
        </>
      ) : (
        /* Payment Selection View */
        <View style={styles.paymentSelectionContainer}>
          <PaymentMethodSelector paymentMethod={paymentMethod} onSelect={setPaymentMethod} localSettings={localSettings} />

          {paymentMethod === 'Cash' && (
            <View style={styles.cashInputsWrapper}>
              <View style={styles.cashInputLine}>
                <Text style={styles.cashInputLabel}>Cash Received</Text>
                <Text style={styles.cashInputValue}>
                  {cashReceived ? `₹${parseFloat(cashReceived).toFixed(2)}` : '₹0.00'}
                </Text>
              </View>
              {parseFloat(cashReceived) >= parseFloat(cart.grandTotal) && (
                <View style={[styles.cashInputLine, { borderTopWidth: 1, borderTopColor: theme.colors.border, paddingTop: 6, marginTop: 4 }]}>
                  <Text style={[styles.cashInputLabel, { color: theme.colors.success, fontWeight: '700' }]}>Change Due</Text>
                  <Text style={[styles.cashInputValue, { color: theme.colors.success, fontWeight: '800', fontSize: 18 }]}>
                    {formatCurrency(parseFloat(cashReceived) - parseFloat(cart.grandTotal))}
                  </Text>
                </View>
              )}
            </View>
          )}

          <View style={styles.bottomControlArea}>
            <View style={styles.actionPillsRow}>
              <Pressable style={styles.actionPill} onPress={customers.openCustomerModal}>
                <Feather name="user" size={14} />
                <Text style={styles.actionPillText}>{customers.selectedCustomer ? customers.selectedCustomer.name : 'Customer'}</Text>
              </Pressable>
              <Pressable style={styles.actionPill}><Feather name="file-text" size={14} /><Text style={styles.actionPillText}>Invoice</Text></Pressable>
            </View>

            {paymentMethod === 'Cash' && (
              <View style={styles.cashTenderContainer}>
                <Text style={styles.cashTenderLabel}>Quick Cash</Text>
                <View style={styles.quickCashRow}>
                  {generateQuickCashSuggestions(cart.grandTotal).map(amount => (
                    <Pressable
                      key={amount}
                      style={[
                        styles.quickCashChip,
                        parseFloat(cashReceived) === amount && styles.quickCashChipActive
                      ]}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setCashReceived(String(amount));
                      }}
                    >
                      <Text style={[
                        styles.quickCashChipText,
                        parseFloat(cashReceived) === amount && styles.quickCashChipTextActive
                      ]}>
                        ₹{amount}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            <View style={{ marginBottom: 12 }}>
              <Numpad mode="payment" onKeyPress={handleNumpad} />
            </View>

            <View style={styles.paymentActionRow}>
              <Pressable style={styles.backBtn} onPress={() => { setCheckoutStep('register'); if (!isDesktop) setMobileView('catalog'); }}>
                <Text style={styles.backBtnText}>Back</Text>
              </Pressable>
              <Pressable style={styles.validateBtn} onPress={handleCheckout}>
                <Text style={styles.validateBtnText}>{paymentMethod === 'Cash' ? 'Cash' : 'Validate'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

    </View>
  );

  // ─── Desktop Right Pane (Catalog / Payment Summary) ───
  const renderRightPane = () => (
    <View style={styles.desktopRightPane}>
      {checkoutStep === 'register' ? (
        <>
          <SearchBar
            inputRef={inputRef}
            barcodeInput={products.barcodeInput}
            onChangeText={products.setBarcodeInput}
            onSubmitEditing={handleBarcodeSubmit}
            useHardwareScanner={useHardwareScanner}
            onToggleScanner={toggleHardwareScanner}
            onCloseRegister={handleOpenClosingView}
            headerFade={headerFade}
            suspendedCount={cart.suspendedCarts.length}
            onHold={handleHoldCart}
            onOpenSuspended={() => setShowSuspendedModal(true)}
          />

          <CategoryPills
            categories={products.categories}
            selectedCategory={products.selectedCategory}
            onSelect={products.setSelectedCategory}
          />
          <ScrollView contentContainerStyle={styles.catalogGrid} showsVerticalScrollIndicator={false}>
            {products.filteredProducts.map(p => {
              const qtyInCart = cart.cart.find(item => item.id === p.id)?.quantity || 0;
              return <ProductTile key={p.id} product={p} cartQty={qtyInCart} onPress={cart.addToCart} />;
            })}
            {products.filteredProducts.length === 0 && (
              <View style={styles.emptyCatalogContainer}>
                <Feather name="package" size={48} color={theme.colors.textMuted} style={{ marginBottom: 12 }} />
                <Text style={styles.emptyText}>No products found</Text>
              </View>
            )}
          </ScrollView>
        </>
      ) : (
        <View style={styles.paymentRightPane}>
          <Text style={styles.paymentHugeTotal}>{formatCurrency(cart.grandTotal)}</Text>
          
          {paymentMethod === 'Cash' && cashReceived && (
            <View style={{ alignItems: 'center', marginBottom: 30 }}>
              <Text style={{ fontSize: 16, color: theme.colors.textSecondary, marginBottom: 8 }}>Cash Received: ₹{parseFloat(cashReceived).toFixed(2)}</Text>
              {parseFloat(cashReceived) >= parseFloat(cart.grandTotal) && (
                <Text style={{ fontSize: 24, fontWeight: '800', color: theme.colors.success }}>
                  Change Due: {formatCurrency(parseFloat(cashReceived) - parseFloat(cart.grandTotal))}
                </Text>
              )}
            </View>
          )}

          <View style={styles.tenderLineWrapper}>
            <View style={styles.tenderLine}>
              <Text style={styles.tenderLineText}>{paymentMethod}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.tenderLineAmount}>₹ {parseFloat(cart.grandTotal).toFixed(2)}</Text>
                <Feather name="x" size={16} color={theme.colors.danger} style={{ marginLeft: 16 }} />
              </View>
            </View>
          </View>
        </View>

      )}
    </View>
  );

  // ─── Main Render ───
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <LoadingOverlay visible={session.isLoading || products.isLoading} message="Processing..." />

      {checkoutStep === 'success' ? (
        <SaleSuccessScreen
          lastSaleData={lastSaleData}
          businessInfo={businessInfo}
          grandTotal={cart.grandTotal}
          paymentMethod={paymentMethod}
          onNewSale={handleNewSale}
          autoPrint={settings.auto_print_receipt}
        />
      ) : checkoutStep === 'closing' && session.sessionSummary ? (
        <ClosingRegisterView
          sessionSummary={session.sessionSummary}
          closingCash={session.closingCash}
          setClosingCash={session.setClosingCash}
          closingCardCount={session.closingCardCount}
          setClosingCardCount={session.setClosingCardCount}
          closingNote={session.closingNote}
          setClosingNote={session.setClosingNote}
          onCloseSession={handleCloseSession}
          onDiscard={() => setCheckoutStep('register')}
          onCashIO={() => setShowCashIO(true)}
          onCoinNotes={() => setShowCoinNotes(true)}
          onDailySaleDownload={handleDailySaleDownload}
        />
      ) : isDesktop ? (
        <View style={[styles.contentWrapper, { flexDirection: 'row' }]}>
          {renderLeftPane()}
          {renderRightPane()}
        </View>
      ) : (
        /* Mobile: show catalog or cart */
        checkoutStep === 'payment' ? renderLeftPane() :
        mobileView === 'catalog' ? renderMobileCatalog() : renderMobileCart()
      )}

      {/* Customer Modal */}
      <CustomerModal
        visible={customers.showCustomerModal}
        onClose={customers.closeCustomerModal}
        customers={customers.filteredCustomers}
        selectedCustomer={customers.selectedCustomer}
        onSelectCustomer={(customer) => {
          customers.selectCustomer(customer);
          if (paymentMethod === 'Customer Account' && checkoutStep === 'payment') {
            setTimeout(handleCheckout, 300);
          }
        }}
        customerSearch={customers.customerSearch}
        onSearchChange={customers.setCustomerSearch}
        isCreatingCustomer={customers.isCreatingCustomer}
        setIsCreatingCustomer={customers.setIsCreatingCustomer}
        newCustomerName={customers.newCustomerName}
        setNewCustomerName={customers.setNewCustomerName}
        newCustomerPhone={customers.newCustomerPhone}
        setNewCustomerPhone={customers.setNewCustomerPhone}
        onCreateCustomer={customers.handleCreateCustomer}
      />

      {/* Discount Modal */}
      <DiscountModal
        visible={showDiscountModal}
        onClose={() => setShowDiscountModal(false)}
        onApply={cart.applyCartDiscount}
        currentDiscount={cart.cartDiscount}
        cartSubtotal={cartSubtotal}
      />

      {/* Suspended Bills Modal */}
      <SuspendedBillsModal
        visible={showSuspendedModal}
        onClose={() => setShowSuspendedModal(false)}
        suspendedCarts={cart.suspendedCarts}
        onRetrieve={handleRetrieveCart}
        onDelete={cart.deleteSuspendedCart}
      />

      {/* Order Note Modal */}
      <OrderNoteModal
        visible={showNoteModal}
        onClose={() => setShowNoteModal(false)}
        orderNote={orderNote}
        setOrderNote={setOrderNote}
      />



      {/* CoinNotes modal */}
      <CoinNotesModal
        visible={showCoinNotes}
        onClose={() => setShowCoinNotes(false)}
        onConfirm={(total) => {
          session.setClosingCash(total.toFixed(2));
          setShowCoinNotes(false);
        }}
      />

      {/* CashInOut modal */}
      <CashInOutModal
        visible={showCashIO}
        onClose={() => setShowCashIO(false)}
        onSuccess={session.refreshSummary}
      />
    </KeyboardAvoidingView>
  );
}

// ─── Styles ───
const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  contentWrapper: { flex: 1 },
  mobileContainer: { flex: 1 },

  // Layout Panes
  desktopLeftPane: { width: 380, borderRightWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, zIndex: 10, ...theme.shadows.medium, paddingBottom: 16 },
  desktopRightPane: { flex: 1, backgroundColor: theme.colors.background },

  // Cart
  cartContainer: { flex: 1, backgroundColor: theme.colors.surface },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', opacity: 0.4 },
  emptyText: { ...theme.typography.headingLg, color: theme.colors.textMuted },

  // Bottom Controls
  bottomControlArea: { paddingHorizontal: 12, paddingTop: 8, backgroundColor: theme.colors.surface, borderTopWidth: 1, borderColor: theme.colors.border },
  actionPillsRow: { flexDirection: 'row', marginBottom: 12, gap: 8 },
  actionPill: { paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: theme.colors.surface },
  actionPillText: { fontSize: 13, fontWeight: '500', color: theme.colors.textSecondary },
  paymentActionRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  backBtn: { flex: 1, paddingVertical: 14, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.md, alignItems: 'center' },
  backBtnText: { color: theme.colors.text, fontWeight: '600', fontSize: 14 },
  validateBtn: { flex: 2, paddingVertical: 14, backgroundColor: theme.colors.primary, borderRadius: theme.borderRadius.md, alignItems: 'center' },
  validateBtnText: { color: 'white', fontWeight: '600', fontSize: 16 },

  // Payment Selection
  paymentSelectionContainer: { flex: 1, backgroundColor: theme.colors.surface, paddingTop: 12 },

  // Catalog
  catalogGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 12, paddingBottom: 120 },
  emptyCatalogContainer: { flex: 1, width: '100%', justifyContent: 'center', alignItems: 'center', marginTop: 100, opacity: 0.4 },

  // Payment Right Pane
  paymentRightPane: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.surface },
  paymentHugeTotal: { fontSize: 72, fontWeight: '500', color: theme.colors.text, marginBottom: 40, letterSpacing: -2 },
  tenderLineWrapper: { width: '80%', maxWidth: 800 },
  tenderLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: theme.colors.surfaceSubdued, padding: 20, borderRadius: theme.borderRadius.md, borderWidth: 1, borderColor: theme.colors.border },
  tenderLineText: { fontSize: 16, color: theme.colors.text, fontWeight: '500' },
  tenderLineAmount: { fontSize: 16, color: theme.colors.textSecondary },

  // Mobile-Specific
  mobileListHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: theme.colors.border, backgroundColor: theme.colors.surface },
  mobileListHeaderText: { ...theme.typography.caption, flex: 1 },
  mobileCartHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 10, backgroundColor: theme.colors.surface, borderBottomWidth: 1, borderColor: theme.colors.border },
  mobileCartBackBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, width: 60 },
  mobileCartBackText: { fontSize: 14, fontWeight: '500', color: theme.colors.text },
  mobileCartTitle: { ...theme.typography.headingSm, textAlign: 'center' },
  mobileBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: theme.colors.critical,
    borderRadius: 7,
    width: 14,
    height: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mobileBadgeText: {
    color: 'white',
    fontSize: 8,
    fontWeight: 'bold',
  },
  mobileCloseRegBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, gap: 6 },

  mobileCloseRegText: { color: theme.colors.critical, fontSize: 13, fontWeight: '500' },

  // Cash Tender Styles
  cashInputsWrapper: {
    padding: 12,
    marginHorizontal: 12,
    marginTop: 8,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cashInputLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  cashInputLabel: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  cashInputValue: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.text,
  },
  cashTenderContainer: {
    paddingVertical: 6,
  },
  cashTenderLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textMuted,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  quickCashRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  quickCashChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
  },
  quickCashChipActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  quickCashChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.textSecondary,
  },
  quickCashChipTextActive: {
    color: theme.colors.primary,
  },
});

