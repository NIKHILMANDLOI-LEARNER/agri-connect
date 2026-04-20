import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage, LANGUAGES } from '../context/LanguageContext';
import { useState } from 'react';

const navItems = [
  { path: '/feed', key: 'feed', icon: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M3 13h1v7c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-7h1a1 1 0 00.7-1.7l-9-9a1 1 0 00-1.4 0l-9 9A1 1 0 003 13z"/>
    </svg>
  )},
  { path: '/marketplace', key: 'market', icon: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M7 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm10 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zM7.2 14.8c0 .1.1.2.2.2h10.2c.8 0 1.5-.5 1.8-1.2L22 5.5a.5.5 0 00-.5-.7H5.2L4.3 2H1v2h2l3.6 7.6L5.2 14c-.7 1.2.2 2.8 1.6 2.8h12.2v-2H7.4c-.1 0-.2-.1-.2-.2v-.1l.8-1.5h7.5c.8 0 1.5-.5 1.8-1.2l2.4-4.3H6.2L7.2 14.8z"/>
    </svg>
  )},
  { path: '/diagnostic', key: 'diagnostic', icon: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z"/>
    </svg>
  )},
  { path: '/learn', key: 'learn', icon: (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/>
    </svg>
  )},
];

export default function Navbar() {
  const { user, userProfile, logout } = useAuth();
  const { t, lang, setLang } = useLanguage();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const handleLogout = async () => {
    setShowDropdown(false);
    await logout();
    navigate('/');
  };

  if (!user) return null;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50">
        <div className="max-w-[1128px] mx-auto px-4 h-[52px] flex items-center gap-2">
          <NavLink to="/feed" className="flex items-center gap-1.5 mr-1 flex-shrink-0">
            <div className="w-8 h-8 bg-primary-600 rounded-md flex items-center justify-center">
              <span className="text-white text-sm font-black">Ag</span>
            </div>
          </NavLink>

          <div className="relative flex-1 max-w-[280px]">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" placeholder={t('search')} className="input-search" />
          </div>

          <div className="flex-1" />

          {/* Language Switcher — Desktop */}
          <div className="relative hidden md:block">
            <button onClick={() => setShowLangMenu(!showLangMenu)}
              className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-gray-100 text-xs font-medium text-gray-600 transition-colors">
              {LANGUAGES.find(l => l.code === lang)?.flag} {lang.toUpperCase()}
              <span className="text-[8px]">▼</span>
            </button>
            {showLangMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowLangMenu(false)} />
                <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-xl z-50 py-1 min-w-[140px] animate-fade-in">
                  {LANGUAGES.map(l => (
                    <button key={l.code}
                      onClick={() => { setLang(l.code); setShowLangMenu(false); }}
                      className={`w-full px-3 py-2 text-left text-sm flex items-center gap-2 hover:bg-gray-50 transition-colors ${
                        lang === l.code ? 'text-primary-600 font-semibold bg-primary-50' : 'text-gray-700'
                      }`}>
                      {l.flag} {l.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Nav Items — Desktop */}
          <nav className="hidden md:flex items-center gap-0">
            {navItems.map(item => (
              <NavLink key={item.path} to={item.path}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center px-4 h-[52px] min-w-[70px] border-b-2 transition-colors duration-150 ${
                    isActive ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-900'
                  }`
                }>
                {item.icon}
                <span className="text-[11px] mt-0.5 font-normal leading-none">{t(item.key)}</span>
              </NavLink>
            ))}

            {/* Profile Dropdown */}
            <div className="relative">
              <button onClick={() => setShowDropdown(!showDropdown)}
                className="flex flex-col items-center justify-center px-4 h-[52px] min-w-[70px] border-b-2 border-transparent text-gray-500 hover:text-gray-900 transition-colors">
                <img src={userProfile?.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile?.name || 'F')}&background=16a34a&color=fff&size=48`}
                  alt="" className="w-6 h-6 rounded-full object-cover" />
                <span className="text-[11px] mt-0.5 font-normal leading-none flex items-center gap-0.5">
                  {t('me')} <span className="text-[8px]">▼</span>
                </span>
              </button>
              {showDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                  <div className="absolute right-0 top-[52px] w-[280px] bg-white border border-gray-200 rounded-lg shadow-xl z-50 animate-fade-in overflow-hidden">
                    <div className="p-4 border-b border-gray-200">
                      <div className="flex items-center gap-3">
                        <img src={userProfile?.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile?.name || 'F')}&background=16a34a&color=fff&size=96`}
                          alt="" className="w-14 h-14 rounded-full object-cover" />
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 text-sm truncate">{userProfile?.name || 'Farmer'}</p>
                          <p className="text-xs text-gray-500 truncate">{userProfile?.bio?.slice(0, 50) || 'AgriConnect Member'}</p>
                        </div>
                      </div>
                      <button onClick={() => { navigate(`/profile/${user.uid}`); setShowDropdown(false); }}
                        className="btn-secondary w-full mt-3 !py-1.5 !text-xs">
                        {t('viewProfile')}
                      </button>
                    </div>
                    <div className="py-1">
                      <button onClick={() => { navigate('/edit-profile'); setShowDropdown(false); }}
                        className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                        ⚙️ {t('settings')}
                      </button>
                    </div>
                    <div className="border-t border-gray-200 py-1">
                      <button onClick={handleLogout}
                        className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50">
                        🚪 {t('signOut')}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-1">
        <div className="flex justify-around items-center">
          {navItems.map(item => (
            <NavLink key={item.path} to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center py-1.5 px-1 min-w-0 transition-colors ${
                  isActive ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'
                }`
              }>
              {item.icon}
              <span className="text-[9px] mt-0.5 font-normal truncate max-w-[50px]">{t(item.key)}</span>
            </NavLink>
          ))}
          <NavLink to={`/profile/${user.uid}`}
            className={({ isActive }) =>
              `flex flex-col items-center py-1.5 px-1 transition-colors ${isActive ? 'text-gray-900' : 'text-gray-400'}`
            }>
            <img src={userProfile?.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile?.name || 'F')}&background=16a34a&color=fff&size=40`}
              alt="" className="w-5 h-5 rounded-full object-cover" />
            <span className="text-[9px] mt-0.5 font-normal">{t('me')}</span>
          </NavLink>
        </div>
      </nav>
    </>
  );
}
