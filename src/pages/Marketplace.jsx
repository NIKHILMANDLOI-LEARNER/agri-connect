import { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useMarketContext } from '../context/MarketContext';
import MarketListingCard from '../components/MarketListingCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { cropCategories, indianStates, units } from '../utils/cropCategories';

const MANDI_RATES = [
  { crop: 'Wheat', mandi: 'Azadpur, Delhi', price: '₹2,275/q', change: '+2.3%', trend: 'up' },
  { crop: 'Rice (Basmati)', mandi: 'Karnal, Haryana', price: '₹4,150/q', change: '+1.1%', trend: 'up' },
  { crop: 'Onion', mandi: 'Lasalgaon, Maharashtra', price: '₹1,850/q', change: '-3.5%', trend: 'down' },
  { crop: 'Tomato', mandi: 'Kolar, Karnataka', price: '₹2,400/q', change: '+5.2%', trend: 'up' },
  { crop: 'Potato', mandi: 'Agra, UP', price: '₹1,200/q', change: '-1.8%', trend: 'down' },
  { crop: 'Soybean', mandi: 'Indore, MP', price: '₹4,500/q', change: '+0.8%', trend: 'up' },
  { crop: 'Cotton', mandi: 'Rajkot, Gujarat', price: '₹6,800/q', change: '+3.1%', trend: 'up' },
  { crop: 'Maize', mandi: 'Davangere, Karnataka', price: '₹1,950/q', change: '-0.5%', trend: 'down' },
];

const SEED_LISTINGS = [
  { id: 'seed-1', type: 'seed', cropName: 'HD-2967 Wheat Seeds', sellerName: 'Krishi Bhandar', quantity: 500, unit: 'kg', price: 3500, state: 'Punjab', district: 'Ludhiana', description: 'Certified HD-2967 wheat seeds. High yield variety, resistant to rust. Germination rate >90%.', isSold: false, createdAt: new Date() },
  { id: 'seed-2', type: 'seed', cropName: 'Pusa Basmati Rice Seeds', sellerName: 'National Seeds Corp', quantity: 200, unit: 'kg', price: 8500, state: 'Haryana', district: 'Karnal', description: 'Pusa Basmati 1121 seeds. Premium aromatic long grain. IARI certified.', isSold: false, createdAt: new Date(Date.now() - 86400000) },
  { id: 'seed-3', type: 'seed', cropName: 'Hybrid Tomato Seeds (Arka Rakshak)', sellerName: 'IIHR Bengaluru', quantity: 50, unit: 'packet', price: 1200, state: 'Karnataka', district: 'Bengaluru', description: 'Triple disease resistant hybrid. Suitable for all seasons. 10g packets.', isSold: false, createdAt: new Date(Date.now() - 172800000) },
  { id: 'seed-4', type: 'seed', cropName: 'BG-II Bt Cotton Seeds', sellerName: 'Mahyco Seeds', quantity: 100, unit: 'packet', price: 800, state: 'Maharashtra', district: 'Nagpur', description: 'Bollworm resistant Bt cotton. 450g packets. Government approved MRP.', isSold: false, createdAt: new Date(Date.now() - 259200000) },
];

const BUY_REQUESTS = [
  { id: 'buy-1', buyerName: 'Patel Foods Pvt Ltd', role: 'Business', cropNeeded: 'Tomato', quantity: '5 ton', location: 'Ahmedabad, Gujarat', budget: '₹15/kg', description: 'Need fresh tomatoes for processing. Regular monthly supply preferred.', contact: 'purchases@patelfoods.in', createdAt: new Date() },
  { id: 'buy-2', buyerName: 'Rajesh Exports', role: 'Business', cropNeeded: 'Basmati Rice', quantity: '50 quintal', location: 'Delhi', budget: '₹4,200/q', description: 'Export quality basmati rice needed. Must meet FSSAI standards.', contact: 'buy@rajeshexports.com', createdAt: new Date(Date.now() - 172800000) },
  { id: 'buy-3', buyerName: 'Kishan Sahakari Samiti', role: 'Cooperative', cropNeeded: 'Wheat', quantity: '100 quintal', location: 'Bhopal, MP', budget: '₹2,300/q', description: 'Buying wheat for govt food distribution. MSP + bonus offered.', contact: '9876543210', createdAt: new Date(Date.now() - 345600000) },
];

export default function Marketplace() {
  const { user, userProfile } = useAuth();
  const { t } = useLanguage();
  const { filteredListings, loading, filters, setFilters, addListing, removeListing, soldListing } = useMarketContext();
  const [activeTab, setActiveTab] = useState('sell');
  const [showForm, setShowForm] = useState(false);
  const [contactModal, setContactModal] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    cropName: '', quantity: '', unit: 'kg', price: '', state: '',
    district: '', imageUrl: '', description: '', role: 'farmer',
  });
  const [posting, setPosting] = useState(false);

  const searchedListings = useMemo(() => {
    if (!searchQuery.trim()) return filteredListings;
    const q = searchQuery.toLowerCase();
    return filteredListings.filter(item =>
      item.cropName?.toLowerCase().includes(q) || item.description?.toLowerCase().includes(q) ||
      item.state?.toLowerCase().includes(q) || item.district?.toLowerCase().includes(q) ||
      item.sellerName?.toLowerCase().includes(q)
    );
  }, [filteredListings, searchQuery]);

  const searchedSeeds = useMemo(() => {
    if (!searchQuery.trim()) return SEED_LISTINGS;
    const q = searchQuery.toLowerCase();
    return SEED_LISTINGS.filter(s => s.cropName.toLowerCase().includes(q) || s.description.toLowerCase().includes(q));
  }, [searchQuery]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!user) return;
    setPosting(true);
    try {
      await addListing(user.uid, userProfile?.name || 'Farmer', formData);
      setFormData({ cropName: '', quantity: '', unit: 'kg', price: '', state: '', district: '', imageUrl: '', description: '', role: 'farmer' });
      setShowForm(false);
    } catch (err) { console.error(err); } finally { setPosting(false); }
  };

  const tabs = [
    { id: 'sell', label: t('sellCrops'), icon: '🌾' },
    { id: 'mandi', label: t('mandiRates'), icon: '📊' },
    { id: 'seeds', label: t('buySeeds'), icon: '🌱' },
    { id: 'buy', label: t('buyRequests'), icon: '🛒' },
  ];

  return (
    <div className="page-container">
      {/* Header */}
      <div className="li-card p-5 mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="section-title">🏪 {t('cropMarketplace')}</h1>
            <p className="section-subtitle">{t('noMiddlemen')}</p>
          </div>
          {activeTab === 'sell' && (
            <button onClick={() => setShowForm(!showForm)} className="btn-primary whitespace-nowrap">
              {showForm ? '✕ ' + t('close') : t('createListing')}
            </button>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchCrops')}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none transition-all text-sm" />
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-bar mb-4 bg-white rounded-lg overflow-hidden border border-gray-200 overflow-x-auto">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`tab-item whitespace-nowrap ${activeTab === tab.id ? 'tab-item-active' : ''}`}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* ── Mandi Rates Tab ── */}
      {activeTab === 'mandi' && (
        <div className="li-card overflow-hidden animate-fade-in">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
              📊 {t('mandiRates')}
              <span className="text-[10px] font-normal text-gray-400">Today's rates (indicative)</span>
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase">
                <tr>
                  <th className="text-left px-4 py-3">Crop</th>
                  <th className="text-left px-4 py-3">Mandi</th>
                  <th className="text-right px-4 py-3">Price</th>
                  <th className="text-right px-4 py-3">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {MANDI_RATES.map((rate, i) => (
                  <tr key={i} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{rate.crop}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{rate.mandi}</td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900">{rate.price}</td>
                    <td className={`px-4 py-3 text-right font-semibold text-xs ${rate.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                      {rate.trend === 'up' ? '▲' : '▼'} {rate.change}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3 text-center border-t border-gray-100">
            <p className="text-[10px] text-gray-400">Source: Agmarknet (Indicative rates, actual may vary)</p>
          </div>
        </div>
      )}

      {/* ── Seeds Tab ── */}
      {activeTab === 'seeds' && (
        <div className="animate-fade-in">
          <p className="text-xs text-gray-500 mb-3 px-1">{searchedSeeds.length} seed listings available</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {searchedSeeds.map(seed => (
              <div key={seed.id} className="li-card-hover overflow-hidden">
                <div className="h-24 bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center text-4xl">🌱</div>
                <div className="p-3.5">
                  <h3 className="font-semibold text-gray-900 text-sm mb-1">{seed.cropName}</h3>
                  <p className="text-xs text-gray-500 mb-2">{seed.description}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-primary-700 font-bold">₹{seed.price.toLocaleString()}</span>
                    <span className="text-gray-400">{seed.quantity} {seed.unit} · {seed.district}</span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1">By {seed.sellerName}</p>
                  <button onClick={() => setContactModal(seed)}
                    className="btn-primary w-full mt-3 !py-1.5 !text-xs">{t('contactSeller')}</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Buy Requests Tab ── */}
      {activeTab === 'buy' && (
        <div className="animate-fade-in space-y-3">
          <p className="text-xs text-gray-500 px-1">{BUY_REQUESTS.length} active buy requests from businesses</p>
          {BUY_REQUESTS.map(req => (
            <div key={req.id} className="li-card p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm">{req.buyerName}</h3>
                  <span className="badge bg-blue-100 text-blue-700 text-[10px] mt-0.5">{req.role}</span>
                </div>
                <span className="text-primary-700 font-bold text-sm">{req.budget}</span>
              </div>
              <p className="text-xs text-gray-600 mb-2">{req.description}</p>
              <div className="flex flex-wrap gap-3 text-[11px] text-gray-500">
                <span>🌾 {req.cropNeeded}</span>
                <span>📦 {req.quantity}</span>
                <span>📍 {req.location}</span>
              </div>
              <button onClick={() => setContactModal(req)}
                className="btn-secondary !text-xs mt-3">{t('contactSeller')}</button>
            </div>
          ))}
        </div>
      )}

      {/* ── Sell Crops Tab ── */}
      {activeTab === 'sell' && (
        <>
          {/* Create Form */}
          {showForm && (
            <form onSubmit={handleCreate} className="li-card p-5 mb-4 animate-slide-up">
              <h3 className="font-semibold text-gray-900 mb-4">New Listing</h3>
              {/* Role selector */}
              <div className="flex gap-2 mb-4">
                {['farmer', 'business'].map(role => (
                  <button key={role} type="button"
                    onClick={() => setFormData(p => ({ ...p, role }))}
                    className={`chip ${formData.role === role ? 'chip-active' : 'chip-inactive'}`}>
                    {role === 'farmer' ? '🧑‍🌾 Farmer' : '🏢 Business'}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Crop Name *</label>
                  <select value={formData.cropName} onChange={(e) => setFormData(p => ({ ...p, cropName: e.target.value }))}
                    className="input-field" required>
                    <option value="">Select crop</option>
                    {cropCategories.map(c => <option key={c.id} value={c.label}>{c.emoji} {c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Price (₹) *</label>
                  <input type="number" value={formData.price} onChange={(e) => setFormData(p => ({ ...p, price: e.target.value }))}
                    className="input-field" placeholder="2500" required min="1" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Quantity *</label>
                  <input type="number" value={formData.quantity} onChange={(e) => setFormData(p => ({ ...p, quantity: e.target.value }))}
                    className="input-field" placeholder="100" required min="1" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Unit *</label>
                  <select value={formData.unit} onChange={(e) => setFormData(p => ({ ...p, unit: e.target.value }))}
                    className="input-field" required>
                    {units.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">State *</label>
                  <select value={formData.state} onChange={(e) => setFormData(p => ({ ...p, state: e.target.value }))}
                    className="input-field" required>
                    <option value="">Select state</option>
                    {indianStates.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">District</label>
                  <input type="text" value={formData.district} onChange={(e) => setFormData(p => ({ ...p, district: e.target.value }))}
                    className="input-field" placeholder="e.g., Nashik" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                  <textarea value={formData.description} onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))}
                    className="input-field resize-none" rows={2} placeholder="Quality, harvest date, etc." />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">{t('cancel')}</button>
                <button type="submit" disabled={posting} className="btn-primary disabled:opacity-40">
                  {posting ? '...' : t('listForSale')}
                </button>
              </div>
            </form>
          )}

          {/* Filters */}
          <div className="li-card p-3 mb-4">
            <div className="flex flex-wrap gap-2 items-end">
              <div className="flex-1 min-w-[100px]">
                <label className="block text-[10px] font-semibold text-gray-400 uppercase mb-1">Crop</label>
                <select value={filters.cropType} onChange={(e) => setFilters(p => ({ ...p, cropType: e.target.value }))}
                  className="input-field !py-1.5 !text-xs">
                  <option value="">{t('all')}</option>
                  {cropCategories.map(c => <option key={c.id} value={c.label}>{c.label}</option>)}
                </select>
              </div>
              <div className="flex-1 min-w-[100px]">
                <label className="block text-[10px] font-semibold text-gray-400 uppercase mb-1">State</label>
                <select value={filters.state} onChange={(e) => setFilters(p => ({ ...p, state: e.target.value }))}
                  className="input-field !py-1.5 !text-xs">
                  <option value="">{t('all')}</option>
                  {indianStates.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <button onClick={() => { setFilters({ cropType: '', state: '', minPrice: '', maxPrice: '', showSold: false }); setSearchQuery(''); }}
                className="text-xs text-primary-600 font-semibold hover:underline pb-1.5">{t('clearAll')}</button>
            </div>
          </div>

          <p className="text-xs text-gray-500 mb-3 px-1">
            {searchedListings.length} {t('listingsFound')}
            {searchQuery && <span> for "<strong>{searchQuery}</strong>"</span>}
          </p>

          {loading ? (
            <LoadingSkeleton type="listing" count={6} />
          ) : searchedListings.length === 0 ? (
            <div className="li-card p-12 text-center">
              <p className="text-4xl mb-3">🏪</p>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">{t('noListings')}</h3>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {searchedListings.map(listing => (
                <MarketListingCard key={listing.id} listing={listing}
                  isOwner={listing.sellerId === user?.uid}
                  onDelete={(id) => window.confirm('Delete?') && removeListing(id)}
                  onSold={soldListing} onContact={(l) => setContactModal(l)} />
              ))}
            </div>
          )}
        </>
      )}

      {/* Contact Modal */}
      {contactModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setContactModal(null)}>
          <div className="li-card p-6 max-w-sm w-full animate-slide-up shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold text-gray-900 text-lg mb-4">Contact Details</h3>
            <div className="space-y-2 text-sm text-gray-700">
              <p><span className="font-medium text-gray-500">Name:</span> {contactModal.sellerName || contactModal.buyerName}</p>
              <p><span className="font-medium text-gray-500">Item:</span> {contactModal.cropName || contactModal.cropNeeded}</p>
              <p><span className="font-medium text-gray-500">Location:</span> {contactModal.district ? `${contactModal.district}, ` : ''}{contactModal.state || contactModal.location}</p>
              {contactModal.contact && (
                <p><span className="font-medium text-gray-500">Contact:</span> {contactModal.contact}</p>
              )}
            </div>
            <button onClick={() => setContactModal(null)} className="btn-primary w-full mt-4">{t('close')}</button>
          </div>
        </div>
      )}
    </div>
  );
}
