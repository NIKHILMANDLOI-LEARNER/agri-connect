import { useState, useEffect, useMemo } from 'react';
import { collection, getDocs, query, orderBy, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import LearningCard from '../components/LearningCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { streamLearnContent } from '../services/claudeService';

const categories = [
  { id: 'all', label: 'All', icon: '📖' },
  { id: 'Soil Health', label: 'Soil Health', icon: '🌍' },
  { id: 'Irrigation Techniques', label: 'Irrigation', icon: '💧' },
  { id: 'Pest & Disease Control', label: 'Pest Control', icon: '🐛' },
  { id: 'Organic Farming', label: 'Organic', icon: '🌿' },
  { id: 'Government Schemes', label: 'Schemes', icon: '🏛️' },
];

const defaultArticles = [
  {
    id: 'default-1',
    title: 'Understanding Soil pH and Its Impact on Crop Growth',
    category: 'Soil Health',
    content: 'Soil pH affects nutrient availability to plants. Most crops prefer a pH between 6.0-7.0. Testing your soil regularly helps determine if amendments like lime or sulfur are needed. A balanced pH ensures optimal nutrient uptake, leading to healthier plants and better yields. Consider composting to naturally buffer soil pH.',
    authorName: 'AgriConnect Team',
    upvotes: 42,
    bookmarkedBy: [],
  },
  {
    id: 'default-2',
    title: 'Drip Irrigation: Save 60% Water While Improving Yields',
    category: 'Irrigation Techniques',
    content: 'Drip irrigation delivers water directly to plant roots through a network of pipes and emitters. This method reduces water waste by 60% compared to flood irrigation. It also reduces weed growth, prevents soil erosion, and allows precise fertilizer application through fertigation. Government subsidies are available under PMKSY.',
    authorName: 'AgriConnect Team',
    upvotes: 67,
    bookmarkedBy: [],
  },
  {
    id: 'default-3',
    title: 'Neem-Based Pest Control: A Farmer\'s Best Friend',
    category: 'Pest & Disease Control',
    content: 'Neem oil is a natural pesticide effective against 200+ insect species. Mix 5ml neem oil with 1 liter of water and a few drops of soap. Spray early morning or late evening for best results. Effective against aphids, whiteflies, and mealybugs. Safe for beneficial insects when used correctly.',
    authorName: 'AgriConnect Team',
    upvotes: 89,
    bookmarkedBy: [],
  },
  {
    id: 'default-4',
    title: 'Vermicomposting: Turn Waste into Black Gold',
    category: 'Organic Farming',
    content: 'Vermicomposting uses earthworms to convert farm waste into nutrient-rich compost. Start with a shaded pit, add organic waste layers with cow dung, and introduce Eisenia fetida worms. In 45-60 days, harvest the rich vermicompost. One ton can replace 50kg of chemical fertilizer. Sells at ₹5-8/kg as additional income.',
    authorName: 'AgriConnect Team',
    upvotes: 56,
    bookmarkedBy: [],
  },
  {
    id: 'default-5',
    title: 'PM-KISAN: ₹6000/year Direct Benefit for Farmers',
    category: 'Government Schemes',
    content: 'Under PM-KISAN, eligible farmer families receive ₹6,000 per year in 3 installments directly to their bank account. All landholding farmers can apply through the PM-KISAN portal or their local agriculture office. Required documents: Aadhaar card, bank passbook, and land ownership records.',
    authorName: 'AgriConnect Team',
    upvotes: 124,
    bookmarkedBy: [],
  },
  {
    id: 'default-6',
    title: 'Crop Rotation: The Ancient Technique That Boosts Modern Yields',
    category: 'Soil Health',
    content: 'Rotating crops between pulses and cereals replenishes nitrogen naturally. Follow a legume crop with a cereal crop. This breaks pest and disease cycles, improves soil structure, and can increase yields by 10-25%. Example rotation: Rice → Wheat → Moong → Mustard. Planning rotation based on water availability is key.',
    authorName: 'AgriConnect Team',
    upvotes: 38,
    bookmarkedBy: [],
  },
  {
    id: 'default-7',
    title: 'Mulching Techniques to Conserve Soil Moisture',
    category: 'Irrigation Techniques',
    content: 'Mulching with crop residues, straw, or plastic sheets reduces water evaporation by 25-30%. Organic mulch also adds nutrients as it decomposes. Apply 5-10cm thick layer around plants. Straw mulching is ideal for vegetables, while plastic mulch works best for cash crops like strawberries and tomatoes.',
    authorName: 'AgriConnect Team',
    upvotes: 31,
    bookmarkedBy: [],
  },
  {
    id: 'default-8',
    title: 'Integrated Pest Management (IPM) Strategies for Small Farms',
    category: 'Pest & Disease Control',
    content: 'IPM combines biological, cultural, and chemical methods to control pests sustainably. Start with resistant varieties, use pheromone traps for monitoring, introduce natural predators like ladybugs, and use chemical pesticides only as a last resort. This approach can reduce pesticide costs by 50% while maintaining yields.',
    authorName: 'AgriConnect Team',
    upvotes: 45,
    bookmarkedBy: [],
  },
];

export default function LearnHub() {
  const { user, userProfile } = useAuth();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [bookmarks, setBookmarks] = useState([]);

  // AI Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiArticle, setAiArticle] = useState(null);
  const [aiStreamText, setAiStreamText] = useState('');

  useEffect(() => {
    loadArticles();
    if (userProfile?.bookmarkedArticles) {
      setBookmarks(userProfile.bookmarkedArticles);
    }
  }, []);

  async function loadArticles() {
    setLoading(true);
    if (!isFirebaseConfigured) {
      setArticles(defaultArticles);
      setLoading(false);
      return;
    }
    try {
      const q = query(collection(db, 'articles'), orderBy('upvotes', 'desc'));
      const snap = await getDocs(q);
      const firestoreArticles = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setArticles(firestoreArticles.length > 0 ? firestoreArticles : defaultArticles);
    } catch (err) {
      console.error('Error loading articles:', err);
      setArticles(defaultArticles);
    } finally {
      setLoading(false);
    }
  }

  // Search + filter
  const filtered = useMemo(() => {
    let result = activeCategory === 'all'
      ? articles
      : articles.filter(a => a.category === activeCategory);

    if (searchQuery.trim() && !aiArticle) {
      const q = searchQuery.toLowerCase();
      result = result.filter(a =>
        a.title?.toLowerCase().includes(q) ||
        a.content?.toLowerCase().includes(q) ||
        a.category?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [articles, activeCategory, searchQuery, aiArticle]);

  // AI search — generates content on any topic
  async function handleAiSearch(e) {
    e.preventDefault();
    if (!searchQuery.trim() || aiLoading) return;

    setAiLoading(true);
    setAiArticle(null);
    setAiStreamText('');

    try {
      const fullText = await streamLearnContent(searchQuery.trim(), (text) => {
        setAiStreamText(text);
      });

      const newArticle = {
        id: 'ai-' + Date.now(),
        title: `AI Guide: ${searchQuery.trim()}`,
        category: 'AI Generated',
        content: fullText,
        authorName: 'AI Assistant',
        upvotes: 0,
        bookmarkedBy: [],
        isAiGenerated: true,
      };
      setAiArticle(newArticle);
    } catch (err) {
      console.error('AI search error:', err);
      setAiStreamText('Sorry, unable to generate content right now. Please try again.');
    } finally {
      setAiLoading(false);
    }
  }

  function clearAiResult() {
    setAiArticle(null);
    setAiStreamText('');
    setSearchQuery('');
  }

  const handleBookmark = async (articleId) => {
    if (!user) return;
    const isBookmarked = bookmarks.includes(articleId);
    const newBookmarks = isBookmarked
      ? bookmarks.filter(id => id !== articleId)
      : [...bookmarks, articleId];
    setBookmarks(newBookmarks);

    if (!isFirebaseConfigured) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        bookmarkedArticles: isBookmarked ? arrayRemove(articleId) : arrayUnion(articleId),
      });
    } catch (err) {
      console.error('Error bookmarking:', err);
    }
  };

  const handleUpvote = async (articleId) => {
    setArticles(prev => prev.map(a =>
      a.id === articleId ? { ...a, upvotes: (a.upvotes || 0) + 1 } : a
    ));

    if (!isFirebaseConfigured) return;
    try {
      if (!articleId.startsWith('default-') && !articleId.startsWith('ai-')) {
        const articleRef = doc(db, 'articles', articleId);
        const current = articles.find(a => a.id === articleId);
        await updateDoc(articleRef, { upvotes: (current?.upvotes || 0) + 1 });
      }
    } catch (err) {
      console.error('Error upvoting:', err);
    }
  };

  return (
    <div className="page-container">
      {/* Header with search */}
      <div className="li-card p-5 mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="section-title">📚 Learn Hub</h1>
            <p className="section-subtitle">Curated agricultural knowledge & AI-powered learning</p>
          </div>
        </div>

        {/* AI Search Bar */}
        <form onSubmit={handleAiSearch} className="relative">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); if (aiArticle) clearAiResult(); }}
            placeholder="Search articles or ask AI anything about farming..."
            className="w-full pl-10 pr-28 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none transition-all text-sm"
          />
          <button type="submit" disabled={!searchQuery.trim() || aiLoading}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 btn-primary !py-1.5 !px-3 !text-xs disabled:opacity-40">
            {aiLoading ? (
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Asking AI...
              </span>
            ) : '✨ Ask AI'}
          </button>
        </form>
      </div>

      {/* AI Generated Result */}
      {(aiStreamText || aiArticle) && (
        <div className="li-card p-5 mb-4 animate-slide-up border-l-4 border-l-indigo-400">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="badge bg-indigo-100 text-indigo-700">✨ AI Generated</span>
              <h3 className="font-semibold text-gray-900 text-sm">
                {aiArticle?.title || `AI Guide: ${searchQuery}`}
              </h3>
            </div>
            <button onClick={clearAiResult}
              className="text-gray-400 hover:text-gray-600 text-sm transition-colors">✕ Close</button>
          </div>
          <div className={`text-sm text-gray-700 whitespace-pre-wrap leading-relaxed ${aiLoading ? 'streaming-cursor' : ''}`}
            dangerouslySetInnerHTML={{
              __html: (aiArticle?.content || aiStreamText)
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>')
                .replace(/\n/g, '<br/>')
            }} />
          {!aiLoading && aiArticle && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <p className="text-[11px] text-gray-400 italic">
                ⚠️ AI-generated content. Always verify with official agricultural resources.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Category Tabs */}
      <div className="flex gap-1.5 mb-4 overflow-x-auto pb-1">
        {categories.map(cat => (
          <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
            className={`chip whitespace-nowrap ${
              activeCategory === cat.id ? 'chip-active' : 'chip-inactive'
            }`}>
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>

      {/* Articles */}
      {loading ? (
        <LoadingSkeleton type="card" count={4} />
      ) : filtered.length === 0 ? (
        <div className="li-card p-12 text-center">
          <p className="text-4xl mb-3">📚</p>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {searchQuery ? `No articles matching "${searchQuery}"` : 'No articles in this category'}
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            {searchQuery ? 'Try asking AI for custom content!' : 'Check back soon'}
          </p>
          {searchQuery && !aiArticle && (
            <button onClick={handleAiSearch} disabled={aiLoading}
              className="btn-primary !text-sm">
              ✨ Generate AI Article
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map(article => (
            <LearningCard key={article.id} article={article}
              isBookmarked={bookmarks.includes(article.id)}
              isAiGenerated={article.isAiGenerated}
              onBookmark={handleBookmark} onUpvote={handleUpvote} />
          ))}
        </div>
      )}
    </div>
  );
}
