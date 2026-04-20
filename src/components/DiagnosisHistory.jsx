import { useState } from 'react';
import { formatDate } from '../utils/formatDate';

export default function DiagnosisHistory({ history, loading }) {
  const [expandedId, setExpandedId] = useState(null);

  if (loading) {
    return (
      <div className="space-y-3 animate-pulse">
        {[1, 2, 3].map(i => (
          <div key={i} className="li-card p-4">
            <div className="h-5 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!history || history.length === 0) {
    return (
      <div className="li-card p-8 text-center">
        <p className="text-4xl mb-3">📋</p>
        <p className="text-gray-500 font-medium text-sm">No diagnosis history yet</p>
        <p className="text-xs text-gray-400 mt-1">Past diagnoses will appear here</p>
      </div>
    );
  }

  const getSeverityBadge = (level) => {
    const normalized = level?.toLowerCase() || '';
    if (normalized.includes('high')) return 'badge-high';
    if (normalized.includes('medium')) return 'badge-medium';
    return 'badge-low';
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 px-1">
        📋 Recent Diagnoses
      </h3>
      {history.map((item) => (
        <div key={item.id}
          className="li-card-hover overflow-hidden cursor-pointer"
          onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}>
          <div className="p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🌿</span>
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm">{item.crop}</h4>
                  <p className="text-[11px] text-gray-500">{item.diseaseIdentified || 'Analysis'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`badge ${getSeverityBadge(item.severityLevel)}`}>
                  {item.severityLevel || 'N/A'}
                </span>
                <span className={`text-gray-400 text-xs transition-transform duration-200 ${expandedId === item.id ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </div>
            </div>

            {item.symptoms?.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {item.symptoms.slice(0, 3).map(s => (
                  <span key={s} className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">{s}</span>
                ))}
                {item.symptoms.length > 3 && (
                  <span className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">+{item.symptoms.length - 3}</span>
                )}
              </div>
            )}
            <p className="text-[10px] text-gray-400 mt-2">{formatDate(item.createdAt)}</p>
          </div>

          {expandedId === item.id && item.fullResult && (
            <div className="px-3.5 pb-3.5 pt-2 border-t border-gray-100 animate-fade-in">
              <div className="text-xs text-gray-600 whitespace-pre-wrap leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: item.fullResult
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                    .replace(/\*(.*?)\*/g, '<em>$1</em>')
                    .replace(/\n/g, '<br/>')
                }} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
