import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import * as marketService from '../services/marketService';
import { isFirebaseConfigured } from '../services/firebase';

const MarketContext = createContext(null);

export function useMarketContext() {
  const ctx = useContext(MarketContext);
  if (!ctx) throw new Error('useMarketContext must be used within MarketProvider');
  return ctx;
}

const DEMO_LISTINGS = [
  {
    id: 'demo-listing-1',
    sellerId: 'farmer-002',
    sellerName: 'Suresh Patil',
    cropName: 'Tomato',
    quantity: 200,
    unit: 'kg',
    price: 2500,
    state: 'Maharashtra',
    district: 'Nashik',
    imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&h=300&fit=crop',
    description: 'Fresh organic tomatoes, harvested this week. No pesticides used.',
    isSold: false,
    createdAt: new Date(),
  },
  {
    id: 'demo-listing-2',
    sellerId: 'farmer-003',
    sellerName: 'Lakshmi Devi',
    cropName: 'Rice',
    quantity: 50,
    unit: 'quintal',
    price: 95000,
    state: 'Andhra Pradesh',
    district: 'Guntur',
    imageUrl: 'https://images.unsplash.com/photo-1536304993881-460e2c608688?w=400&h=300&fit=crop',
    description: 'Sona Masuri rice, premium quality, this season harvest.',
    isSold: false,
    createdAt: new Date(Date.now() - 86400000),
  },
  {
    id: 'demo-listing-3',
    sellerId: 'farmer-004',
    sellerName: 'Rajesh Singh',
    cropName: 'Wheat',
    quantity: 100,
    unit: 'quintal',
    price: 210000,
    state: 'Punjab',
    district: 'Ludhiana',
    imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&h=300&fit=crop',
    description: 'HD-2967 wheat variety. Clean grain, good for chapati flour.',
    isSold: false,
    createdAt: new Date(Date.now() - 172800000),
  },
  {
    id: 'demo-listing-4',
    sellerId: 'farmer-005',
    sellerName: 'Anita Kumari',
    cropName: 'Onion',
    quantity: 500,
    unit: 'kg',
    price: 7500,
    state: 'Maharashtra',
    district: 'Pune',
    imageUrl: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400&h=300&fit=crop',
    description: 'Red onions, stored in proper ventilation. Good shelf life.',
    isSold: false,
    createdAt: new Date(Date.now() - 259200000),
  },
  {
    id: 'demo-listing-5',
    sellerId: 'farmer-006',
    sellerName: 'Mohan Lal',
    cropName: 'Mango',
    quantity: 100,
    unit: 'crate',
    price: 45000,
    state: 'Uttar Pradesh',
    district: 'Lucknow',
    imageUrl: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&h=300&fit=crop',
    description: 'Dasheri mangoes, naturally ripened. Sweet and aromatic.',
    isSold: true,
    createdAt: new Date(Date.now() - 604800000),
  },
  {
    id: 'demo-listing-6',
    sellerId: 'demo-user-001',
    sellerName: 'Ramesh Kumar',
    cropName: 'Potato',
    quantity: 300,
    unit: 'kg',
    price: 4500,
    state: 'Maharashtra',
    district: 'Nashik',
    imageUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82ber49?w=400&h=300&fit=crop',
    description: 'Fresh potatoes from my farm. Good size, clean.',
    isSold: false,
    createdAt: new Date(Date.now() - 43200000),
  },
];

export function MarketProvider({ children }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    cropType: '',
    state: '',
    minPrice: '',
    maxPrice: '',
    showSold: false,
  });

  useEffect(() => {
    loadListings();
  }, []);

  async function loadListings() {
    setLoading(true);
    if (!isFirebaseConfigured) {
      setListings(DEMO_LISTINGS);
      setLoading(false);
      return;
    }
    try {
      const data = await marketService.getListings();
      setListings(data);
    } catch (err) {
      console.error('Error loading listings:', err);
      setListings(DEMO_LISTINGS);
    } finally {
      setLoading(false);
    }
  }

  const filteredListings = useMemo(() => {
    return listings.filter(item => {
      if (!filters.showSold && item.isSold) return false;
      if (filters.cropType && item.cropName?.toLowerCase() !== filters.cropType.toLowerCase()) return false;
      if (filters.state && item.state !== filters.state) return false;
      if (filters.minPrice && item.price < Number(filters.minPrice)) return false;
      if (filters.maxPrice && item.price > Number(filters.maxPrice)) return false;
      return true;
    });
  }, [listings, filters]);

  const addListing = useCallback(async (sellerId, sellerName, data) => {
    if (!isFirebaseConfigured) {
      const newListing = {
        id: 'demo-' + Date.now(),
        sellerId, sellerName,
        ...data,
        quantity: Number(data.quantity),
        price: Number(data.price),
        isSold: false,
        createdAt: new Date(),
      };
      setListings(prev => [newListing, ...prev]);
      return newListing;
    }
    const newListing = await marketService.createListing(sellerId, sellerName, data);
    setListings(prev => [newListing, ...prev]);
    return newListing;
  }, []);

  const removeListing = useCallback(async (listingId) => {
    if (!isFirebaseConfigured) {
      setListings(prev => prev.filter(l => l.id !== listingId));
      return;
    }
    await marketService.deleteListing(listingId);
    setListings(prev => prev.filter(l => l.id !== listingId));
  }, []);

  const editListing = useCallback(async (listingId, updates) => {
    if (!isFirebaseConfigured) {
      setListings(prev => prev.map(l => l.id === listingId ? { ...l, ...updates } : l));
      return;
    }
    await marketService.updateListing(listingId, updates);
    setListings(prev => prev.map(l => l.id === listingId ? { ...l, ...updates } : l));
  }, []);

  const soldListing = useCallback(async (listingId) => {
    if (!isFirebaseConfigured) {
      setListings(prev => prev.map(l => l.id === listingId ? { ...l, isSold: true } : l));
      return;
    }
    await marketService.markSold(listingId);
    setListings(prev => prev.map(l => l.id === listingId ? { ...l, isSold: true } : l));
  }, []);

  const value = {
    listings,
    filteredListings,
    loading,
    filters,
    setFilters,
    addListing,
    removeListing,
    editListing,
    soldListing,
    refreshListings: loadListings,
  };

  return (
    <MarketContext.Provider value={value}>
      {children}
    </MarketContext.Provider>
  );
}
