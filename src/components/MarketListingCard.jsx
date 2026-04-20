import { formatPrice, formatDate } from '../utils/formatDate';

export default function MarketListingCard({ listing, onEdit, onDelete, onSold, onContact, isOwner }) {
  return (
    <div className={`li-card-hover overflow-hidden animate-fade-in ${listing.isSold ? 'opacity-60' : ''}`}>
      {/* Image */}
      <div className="relative h-40 bg-gray-100 overflow-hidden">
        {listing.imageUrl ? (
          <img src={listing.imageUrl} alt={listing.cropName}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl bg-gradient-to-br from-primary-50 to-green-50">🌾</div>
        )}
        {listing.isSold && (
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <span className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold -rotate-6 shadow-lg">SOLD</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-gray-900 text-sm leading-tight">{listing.cropName}</h3>
          <span className="text-sm font-bold text-primary-700 whitespace-nowrap">{formatPrice(listing.price)}</span>
        </div>

        <div className="text-xs text-gray-500 space-y-0.5 mb-2">
          <p>📦 {listing.quantity} {listing.unit}</p>
          <p>📍 {listing.district ? `${listing.district}, ` : ''}{listing.state}</p>
        </div>

        {listing.description && (
          <p className="text-xs text-gray-400 line-clamp-2 mb-2">{listing.description}</p>
        )}

        <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
          <span>By {listing.sellerName || 'Farmer'}</span>
          <span>{formatDate(listing.createdAt)}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          {isOwner ? (
            <>
              {!listing.isSold && (
                <button onClick={() => onSold(listing.id)}
                  className="flex-1 text-xs font-semibold py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                  Mark Sold
                </button>
              )}
              <button onClick={() => onDelete(listing.id)}
                className="text-xs font-semibold py-2 px-3 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            </>
          ) : (
            <button onClick={() => onContact(listing)} disabled={listing.isSold}
              className="flex-1 btn-primary !py-2 !text-xs disabled:opacity-40">
              Contact Seller
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
