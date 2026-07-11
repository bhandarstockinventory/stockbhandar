import React, { useMemo } from 'react';
import { NavigationContainer as NavContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuthStore } from '../shared/store/useAuthStore';
import { useTheme } from '../context/ThemeContext';
import { View, ActivityIndicator, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';

// Import screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import BillingScreen from '../features/pos/BillingScreen';
import AddProductScreen from '../features/inventory/AddProductScreen';
import InventoryScreen from '../features/inventory/InventoryScreen';
import DashboardScreen from '../screens/DashboardScreen';
import RecentOrdersScreen from '../screens/RecentOrdersScreen';
import SalesOrderDetailScreen from '../screens/SalesOrderDetailScreen';
import SessionScreen from '../screens/SessionScreen';
import CustomersScreen from '../features/crm/CustomersScreen';
import SuperAdminScreen from '../screens/SuperAdminScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ProductsScreen from '../screens/ProductsScreen';
import InvoiceListScreen from '../features/invoicing/InvoiceListScreen';
import InvoiceDetailScreen from '../features/invoicing/InvoiceDetailScreen';
import SupplierListScreen from '../features/procurement/SupplierListScreen';
import PurchaseOrderListScreen from '../features/procurement/PurchaseOrderListScreen';
import ProductSettingsScreen from '../features/inventory/ProductSettingsScreen';
import AnalyticsScreen from '../features/analytics/AnalyticsScreen';
import ExpenseScreen from '../features/expenses/ExpenseScreen';
import TeamScreen from '../features/team/TeamScreen';
import ExportScreen from '../features/exports/ExportScreen';
import InvoiceSettingsScreen from '../features/invoicing/InvoiceSettingsScreen';
import ReturnsListScreen from '../features/returns/ReturnsListScreen';
import ReturnDetailScreen from '../features/returns/ReturnDetailScreen';
import CreatePurchaseOrderScreen from '../features/procurement/CreatePurchaseOrderScreen';
import CreateReturnScreen from '../features/returns/CreateReturnScreen';
import POSSettingsScreen from '../features/pos/POSSettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ─── POS Stack ────────────────────────────────────────────────────────
function POSStack() {
  const { theme } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackScreenOptions(theme)}>
      <Stack.Screen name="Session" component={SessionScreen} options={{ title: 'Open Cash Register' }} />
      <Stack.Screen name="Billing" component={BillingScreen} options={{ title: 'Create Bill' }} />
    </Stack.Navigator>
  );
}

// ─── Products Stack ───────────────────────────────────────────────────
function ProductsStack() {
  const { theme } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackScreenOptions(theme)}>
      <Stack.Screen name="ProductsList" component={ProductsScreen} options={{ title: 'Products' }} />
      <Stack.Screen name="AddProduct" component={AddProductScreen} options={{ title: 'Add Product' }} />
      <Stack.Screen name="ProductSettings" component={ProductSettingsScreen} options={{ title: 'Product Settings' }} />
    </Stack.Navigator>
  );
}

// ─── More Stack (Hub for all other screens) ───────────────────────────
function MoreStack() {
  const { theme } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackScreenOptions(theme)}>
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Billing" component={BillingScreen} options={{ title: 'Create Bill' }} />
      <Stack.Screen name="Session" component={SessionScreen} options={{ title: 'Open Cash Register' }} />
      <Stack.Screen name="AddProduct" component={AddProductScreen} options={{ title: 'Add Product' }} />
      <Stack.Screen name="Products" component={ProductsScreen} options={{ title: 'Products' }} />
      <Stack.Screen name="Inventory" component={InventoryScreen} options={{ title: 'Inventory Logs' }} />
      <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Dashboard Overview' }} />
      <Stack.Screen name="RecentOrders" component={RecentOrdersScreen} options={{ title: 'Sales Orders' }} />
      <Stack.Screen name="SalesOrderDetail" component={SalesOrderDetailScreen} options={{ title: 'Order Details' }} />
      <Stack.Screen name="Customers" component={CustomersScreen} options={{ title: 'Customer Ledger' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Store Settings' }} />
      <Stack.Screen name="Invoices" component={InvoiceListScreen} options={{ title: 'GST Invoices' }} />
      <Stack.Screen name="InvoiceDetail" component={InvoiceDetailScreen} options={{ title: 'Invoice' }} />
      <Stack.Screen name="Suppliers" component={SupplierListScreen} options={{ title: 'Suppliers' }} />
      <Stack.Screen name="PurchaseOrders" component={PurchaseOrderListScreen} options={{ title: 'Purchase Orders' }} />
      <Stack.Screen name="CreatePurchaseOrder" component={CreatePurchaseOrderScreen} options={{ title: 'New Purchase Order' }} />
      <Stack.Screen name="Analytics" component={AnalyticsScreen} options={{ title: 'Analytics & Reports' }} />
      <Stack.Screen name="Expenses" component={ExpenseScreen} options={{ title: 'Expenses' }} />
      <Stack.Screen name="Team" component={TeamScreen} options={{ title: 'Team & Access' }} />
      <Stack.Screen name="Export" component={ExportScreen} options={{ title: 'Export & Labels' }} />
      <Stack.Screen name="InvoiceSettings" component={InvoiceSettingsScreen} options={{ title: 'Invoice Settings' }} />
      <Stack.Screen name="Returns" component={ReturnsListScreen} options={{ title: 'Returns & Credit Notes' }} />
      <Stack.Screen name="CreateReturn" component={CreateReturnScreen} options={{ title: 'Process Return' }} />
      <Stack.Screen name="ReturnDetail" component={ReturnDetailScreen} options={{ title: 'Credit Note' }} />
      <Stack.Screen name="POSSettings" component={POSSettingsScreen} options={{ title: 'POS Settings' }} />
      <Stack.Screen name="ProductSettings" component={ProductSettingsScreen} options={{ title: 'Product Settings' }} />
    </Stack.Navigator>
  );
}

// ─── Dashboard Stack ──────────────────────────────────────────────────
function DashboardStack() {
  const { theme } = useTheme();
  return (
    <Stack.Navigator screenOptions={stackScreenOptions(theme)}>
      <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Dashboard Overview' }} />
      <Stack.Screen name="RecentOrders" component={RecentOrdersScreen} options={{ title: 'Sales Orders' }} />
      <Stack.Screen name="SalesOrderDetail" component={SalesOrderDetailScreen} options={{ title: 'Order Details' }} />
    </Stack.Navigator>
  );
}

// ─── Main Tab Navigator ───────────────────────────────────────────────
function MainTabs() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 0.2,
        },
      }}
    >
      <Tab.Screen
        name="POSTab"
        component={POSStack}
        options={{
          tabBarLabel: 'POS',
          tabBarIcon: ({ color, size }) => <Feather name="shopping-cart" size={size - 2} color={color} />,
        }}
      />
      <Tab.Screen
        name="ProductsTab"
        component={ProductsStack}
        options={{
          tabBarLabel: 'Products',
          tabBarIcon: ({ color, size }) => <Feather name="box" size={size - 2} color={color} />,
        }}
      />
      <Tab.Screen
        name="DashboardTab"
        component={DashboardStack}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Feather name="bar-chart-2" size={size - 2} color={color} />,
        }}
      />
      <Tab.Screen
        name="MoreTab"
        component={MoreStack}
        options={{
          tabBarLabel: 'More',
          tabBarIcon: ({ color, size }) => <Feather name="menu" size={size - 2} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

// ─── Shared Stack Screen Options ──────────────────────────────────────
const stackScreenOptions = (theme) => ({
  headerStyle: {
    backgroundColor: theme.colors.surface,
  },
  headerTintColor: theme.colors.text,
  headerTitleStyle: {
    fontWeight: '600',
  },
  contentStyle: {
    backgroundColor: theme.colors.background,
  },
  headerShadowVisible: false,
});

// ─── Root Navigator ───────────────────────────────────────────────────
export default function AppNavigator() {
  const { theme } = useTheme();
  const user = useAuthStore(state => state.user);
  const isLoading = useAuthStore(state => state.isLoading);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user == null ? (
          // Auth flow
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : user.role === 'super_admin' ? (
          // Super Admin
          <Stack.Screen 
            name="SuperAdmin" 
            component={SuperAdminScreen} 
            options={{ 
              headerShown: true,
              title: 'Global Admin Dashboard',
              headerStyle: { backgroundColor: theme.colors.surface },
              headerTintColor: theme.colors.text,
              headerShadowVisible: false,
            }} 
          />
        ) : (
          // Main app with bottom tabs
          <Stack.Screen name="MainTabs" component={MainTabs} />
        )}
      </Stack.Navigator>
    </NavContainer>
  );
}
