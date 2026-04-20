import { Link } from 'react-router-dom';

export default function ProfileHeader({ profile, isOwnProfile, isFollowing, onToggleFollow, postCount }) {
  return (
    <div className="li-card overflow-hidden animate-fade-in">
      {/* Banner */}
      <div className="h-24 bg-gradient-to-r from-primary-700 via-primary-600 to-primary-500"></div>

      <div className="px-5 pb-5">
        {/* Avatar + Info */}
        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-12 sm:-mt-10 mb-4">
          <div className="relative flex-shrink-0">
            <img
              src={profile.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name || 'F')}&background=16a34a&color=fff&size=200`}
              alt={profile.name}
              className="w-[100px] h-[100px] rounded-full object-cover border-4 border-white shadow-lg"
            />
            {profile.experience > 0 && (
              <span className="absolute bottom-1 right-1 bg-primary-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                {profile.experience}yr
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0 text-center sm:text-left pt-2 overflow-hidden">
            <h2 className="text-xl font-bold text-gray-900 truncate">{profile.name}</h2>
            <p className="text-sm text-gray-500 truncate">
              {profile.region && `${profile.region}, `}{profile.state || 'India'}
            </p>
            {profile.bio && (
              <p className="text-sm text-gray-600 mt-1 leading-relaxed line-clamp-2">{profile.bio}</p>
            )}
            <p className="text-xs text-primary-600 font-semibold mt-1.5">
              {profile.followers?.length || 0} followers · {profile.following?.length || 0} following
            </p>
          </div>

          <div className="flex-shrink-0 flex gap-2">
            {isOwnProfile ? (
              <Link to="/edit-profile" className="btn-secondary !text-xs">✏️ Edit</Link>
            ) : (
              <button onClick={onToggleFollow}
                className={isFollowing ? 'btn-secondary !text-xs' : 'btn-primary !text-xs'}>
                {isFollowing ? '✅ Following' : '➕ Follow'}
              </button>
            )}
          </div>
        </div>

        {/* Crops & Skills — with overflow control */}
        {profile.cropsGrown?.length > 0 && (
          <div className="overflow-hidden mb-2">
            <div className="flex flex-wrap gap-1.5">
              {profile.cropsGrown.slice(0, 8).map(crop => (
                <span key={crop} className="chip chip-inactive !text-[11px] !py-0.5">🌱 {crop}</span>
              ))}
              {profile.cropsGrown.length > 8 && (
                <span className="chip chip-inactive !text-[11px] !py-0.5">+{profile.cropsGrown.length - 8}</span>
              )}
            </div>
          </div>
        )}
        {profile.skills?.length > 0 && (
          <div className="overflow-hidden">
            <div className="flex flex-wrap gap-1.5">
              {profile.skills.slice(0, 6).map(skill => (
                <span key={skill} className="text-[11px] px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full font-medium">
                  ⚡ {skill}
                </span>
              ))}
              {profile.skills.length > 6 && (
                <span className="text-[11px] px-2.5 py-0.5 bg-gray-100 text-gray-500 rounded-full">
                  +{profile.skills.length - 6}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
