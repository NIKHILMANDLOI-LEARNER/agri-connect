export default function DiagnosisResultCard({ streamText, parsedResult, isLoading }) {
  const getSeverityBadge = (level) => {
    const normalized = level?.toLowerCase() || '';
    if (normalized.includes('high')) return 'badge-high';
    if (normalized.includes('medium')) return 'badge-medium';
    return 'badge-low';
  };

  return (
    <div className="li-card p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
          🔬 Diagnostic Result
        </h3>
        {parsedResult && (
          <span className={`badge ${getSeverityBadge(parsedResult.severityLevel)}`}>
            {parsedResult.severityLevel || 'Analyzing'}
          </span>
        )}
      </div>

      {parsedResult?.diseaseIdentified && (
        <div className="mb-4 p-3 bg-primary-50 rounded-lg border border-primary-100">
          <p className="text-xs text-primary-600 font-medium">Identified Condition:</p>
          <p className="text-base font-bold text-primary-800">{parsedResult.diseaseIdentified}</p>
        </div>
      )}

      <div className="prose prose-sm max-w-none text-gray-700">
        <div
          className={`whitespace-pre-wrap leading-relaxed text-sm ${isLoading ? 'streaming-cursor' : ''}`}
          dangerouslySetInnerHTML={{
            __html: streamText
              .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
              .replace(/\*(.*?)\*/g, '<em>$1</em>')
              .replace(/\n/g, '<br/>')
          }}
        />
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100">
        <p className="text-[11px] text-gray-400 italic">
          ⚠️ This is an AI-assisted diagnosis. Consult your local KVK for severe outbreaks.
        </p>
      </div>
    </div>
  );
}
