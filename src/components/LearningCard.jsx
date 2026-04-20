export default function LearningCard({ article, isBookmarked, onBookmark, onUpvote, isAiGenerated }) {
  const categoryColors = {
    'Soil Health': 'bg-amber-100 text-amber-700',
    'Irrigation Techniques': 'bg-blue-100 text-blue-700',
    'Pest & Disease Control': 'bg-red-100 text-red-700',
    'Organic Farming': 'bg-green-100 text-green-700',
    'Government Schemes': 'bg-purple-100 text-purple-700',
    'AI Generated': 'bg-indigo-100 text-indigo-700',
  };

  const categoryEmojis = {
    'Soil Health': '🌍',
    'Irrigation Techniques': '💧',
    'Pest & Disease Control': '🐛',
    'Organic Farming': '🌿',
    'Government Schemes': '🏛️',
    'AI Generated': '🤖',
  };

  return (
    <article className="li-card-hover animate-fade-in overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <span className={`badge ${categoryColors[article.category] || 'bg-gray-100 text-gray-600'}`}>
            {categoryEmojis[article.category] || '📖'} {article.category}
          </span>
          <div className="flex items-center gap-1">
            {isAiGenerated && (
              <span className="badge bg-indigo-100 text-indigo-600">✨ AI</span>
            )}
            <button
              onClick={() => onBookmark(article.id)}
              className={`p-1.5 rounded-lg transition-all duration-200 ${
                isBookmarked ? 'text-amber-500 bg-amber-50' : 'text-gray-400 hover:text-amber-500 hover:bg-amber-50'
              }`}>
              <svg className="w-5 h-5" fill={isBookmarked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
              </svg>
            </button>
          </div>
        </div>

        <h3 className="text-base font-semibold text-gray-900 mb-2 leading-tight">
          {article.title}
        </h3>

        <p className="text-sm text-gray-600 leading-relaxed mb-4 line-clamp-3">
          {article.content}
        </p>

        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <button onClick={() => onUpvote(article.id)}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 transition-colors font-medium">
            👍 {article.upvotes || 0} helpful
          </button>
          <span className="text-xs text-gray-400">
            By {article.authorName || 'AgriConnect'}
          </span>
        </div>
      </div>
    </article>
  );
}
