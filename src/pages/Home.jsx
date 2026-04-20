import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { login, signup, googleLogin, user, loading } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user && !loading) {
    return <Navigate to="/feed" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        if (!formData.name.trim()) { setError('Name is required'); setSubmitting(false); return; }
        await signup(formData.email, formData.password, formData.name.trim());
      }
      // Redirect will be automatically handled by the if(user) block above
    } catch (err) {
      setError(err.message?.replace('Firebase: ', '').replace(/\(.*\)/, '') || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    try { 
      await googleLogin(); 
      // Redirect will be automatically handled
    }
    catch (err) { setError(err.message?.replace('Firebase: ', '') || 'Google login failed'); }
  };

  return (
    <div className="min-h-screen bg-[#f3f2ef]">
      {/* Header bar */}
      <header className="bg-white">
        <div className="max-w-[1128px] mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-primary-600 rounded-md flex items-center justify-center">
              <span className="text-white text-base font-black">Ag</span>
            </div>
            <span className="text-xl font-bold text-primary-700 hidden sm:block">AgriConnect</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => { setIsLogin(true); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }}
              className="btn-ghost">Sign in</button>
            <button onClick={() => { setIsLogin(false); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }}
              className="btn-secondary">Join now</button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-[1128px] mx-auto px-6 pt-12 pb-8">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="animate-fade-in">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-light text-gray-800 leading-tight mb-5">
              Welcome to your<br />
              <span className="text-primary-600 font-semibold">farming community</span>
            </h1>
            <p className="text-lg text-gray-600 leading-relaxed mb-8 max-w-md">
              Connect with fellow farmers, trade crops directly, learn modern techniques, and get AI-powered crop diagnostics.
            </p>

            {/* Feature pills */}
            <div className="flex flex-wrap gap-2 mb-8">
              {[
                { icon: '📰', text: 'Agri Feed' },
                { icon: '🏪', text: 'Marketplace' },
                { icon: '🔬', text: 'AI Diagnostic' },
                { icon: '📚', text: 'Learn Hub' },
              ].map(f => (
                <span key={f.text} className="inline-flex items-center gap-1.5 px-4 py-2 bg-white rounded-full border border-gray-200 text-sm font-medium text-gray-700 shadow-sm">
                  {f.icon} {f.text}
                </span>
              ))}
            </div>
          </div>

          {/* Hero image area */}
          <div className="hidden md:flex justify-center">
            <div className="w-full max-w-[400px] aspect-square bg-gradient-to-br from-primary-100 to-primary-50 rounded-full flex items-center justify-center relative overflow-hidden">
              <div className="text-center z-10">
                <p className="text-7xl mb-4">🌾</p>
                <p className="text-xl font-semibold text-primary-700">Connect. Trade.</p>
                <p className="text-xl font-semibold text-primary-700">Learn. Diagnose.</p>
              </div>
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-8 left-12 text-5xl">🌿</div>
                <div className="absolute bottom-16 right-10 text-5xl">🌱</div>
                <div className="absolute top-24 right-20 text-4xl">🧑‍🌾</div>
                <div className="absolute bottom-8 left-20 text-4xl">🚜</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Auth Section */}
      <section id="auth-section" className="max-w-[1128px] mx-auto px-6 pb-16">
        <div className="max-w-[400px] mx-auto">
          <div className="li-card p-6 shadow-lg">
            <h2 className="text-2xl font-semibold text-gray-900 mb-1">
              {isLogin ? 'Sign in' : 'Join AgriConnect'}
            </h2>
            <p className="text-sm text-gray-500 mb-5">
              {isLogin ? 'Stay connected with the farming community.' : 'Make the most of your farming network.'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
                  <input type="text" value={formData.name}
                    onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
                    className="input-field" placeholder="Ramesh Kumar" required={!isLogin} />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" value={formData.email}
                  onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))}
                  className="input-field" placeholder="farmer@example.com" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input type="password" value={formData.password}
                  onChange={(e) => setFormData(p => ({ ...p, password: e.target.value }))}
                  className="input-field" placeholder="6+ characters" required minLength={6} />
              </div>

              {error && (
                <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200 animate-fade-in">
                  {error}
                </div>
              )}

              <button type="submit" disabled={submitting}
                className="btn-primary w-full !py-3 !text-base disabled:opacity-50">
                {submitting ? 'Please wait...' : isLogin ? 'Sign in' : 'Agree & Join'}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-white px-4 text-gray-500">or</span>
              </div>
            </div>

            {/* Google */}
            <button onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 px-4 py-2.5 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors text-sm font-semibold text-gray-700">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>

            {/* Toggle */}
            <p className="text-center text-sm text-gray-600 mt-5">
              {isLogin ? "New to AgriConnect? " : "Already on AgriConnect? "}
              <button onClick={() => { setIsLogin(!isLogin); setError(''); }}
                className="text-primary-600 font-semibold hover:underline">
                {isLogin ? 'Join now' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-6">
        <div className="max-w-[1128px] mx-auto px-6 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-primary-600 rounded flex items-center justify-center">
              <span className="text-white text-[8px] font-black">Ag</span>
            </div>
            <span>AgriConnect © 2024</span>
          </div>
          <div className="flex gap-4">
            <span>Made for India's farmers 🇮🇳</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
