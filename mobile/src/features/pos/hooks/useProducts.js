import { useState, useEffect, useCallback, useMemo } from 'react';
import { Alert } from 'react-native';
import { getProducts, getProductByBarcode } from '../../../db/productQueries';
import useDebounce from '../../../hooks/useDebounce';

/**
 * useProducts — Manages product catalog state for the POS billing screen.
 *
 * Handles: loading products from SQLite, search/filter by barcode/name,
 * category filtering, barcode submit, and debounced search.
 */
export default function useProducts() {
  const [allProducts, setAllProducts] = useState([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(false);

  const debouncedBarcode = useDebounce(barcodeInput, 200);

  // ─── Load Products from SQLite ───
  const loadProducts = useCallback(async () => {
    try {
      const prods = await getProducts();
      setAllProducts(prods);
    } catch (e) {
      console.error('Error loading products from DB', e);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // ─── Categories (derived from products) ───
  const categories = useMemo(() => {
    return ['All', ...new Set(allProducts.map(p => p.category || 'General'))];
  }, [allProducts]);

  // ─── Filtered Products (search + category) ───
  const filteredProducts = useMemo(() => {
    return allProducts.filter(p => {
      const search = debouncedBarcode.toLowerCase();
      const cat = p.category || 'General';
      const matchesSearch = p.name.toLowerCase().includes(search) ||
        (p.barcode && p.barcode.includes(search)) ||
        cat.toLowerCase().includes(search);
      const matchesCategory = selectedCategory === 'All' || cat === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [allProducts, debouncedBarcode, selectedCategory]);

  // ─── Barcode Submit Handler ───
  // Returns the matched product or null. Caller is responsible for adding to cart.
  const handleBarcodeSubmit = useCallback(async () => {
    if (!barcodeInput.trim()) return null;
    const code = barcodeInput.trim();

    // Fast local find
    const localMatch = allProducts.find(p => p.barcode === code);
    if (localMatch) {
      setBarcodeInput('');
      return localMatch;
    }

    // DB lookup
    setIsLoading(true);
    try {
      const product = await getProductByBarcode(code);
      if (product) {
        setBarcodeInput('');
        return product;
      } else {
        Alert.alert('Not Found', 'Product with this barcode was not found.');
        return null;
      }
    } catch {
      Alert.alert('Error', 'Failed to fetch product.');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [barcodeInput, allProducts]);

  return {
    allProducts,
    barcodeInput,
    setBarcodeInput,
    selectedCategory,
    setSelectedCategory,
    filteredProducts,
    categories,
    isLoading,

    loadProducts,
    handleBarcodeSubmit,
  };
}
