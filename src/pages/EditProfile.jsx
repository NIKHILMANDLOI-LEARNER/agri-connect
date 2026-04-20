import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../hooks/useProfile';
import { cropCategories, indianStates } from '../utils/cropCategories';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function EditProfile() {
  const { user, userProfile } = useAuth();
  const { saveProfile } = useProfile(user?.uid);
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', bio: '', region: '', state: '',
    experience: 0, profilePhoto: '',
    cropsGrown: [], skills: [],
  });
  const [newCrop, setNewCrop] = useState('');
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    if (userProfile) {
      setForm({
        name: userProfile.name || '',
        bio: userProfile.bio || '',
        region: userProfile.region || '',
        state: userProfile.state || '',
        experience: userProfile.experience || 0,
        profilePhoto: userProfile.profilePhoto || '',
        cropsGrown: userProfile.cropsGrown || [],
        skills: userProfile.skills || [],
      });
    }
  }, [userProfile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveProfile(form);
      navigate(`/profile/${user.uid}`);
    } catch (err) {
      console.error('Error saving profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const addCrop = () => {
    if (newCrop && !form.cropsGrown.includes(newCrop)) {
      setForm(p => ({ ...p, cropsGrown: [...p.cropsGrown, newCrop] }));
      setNewCrop('');
    }
  };

  const removeCrop = (crop) => {
    setForm(p => ({ ...p, cropsGrown: p.cropsGrown.filter(c => c !== crop) }));
  };

  const addSkill = () => {
    if (newSkill.trim() && !form.skills.includes(newSkill.trim())) {
      setForm(p => ({ ...p, skills: [...p.skills, newSkill.trim()] }));
      setNewSkill('');
    }
  };

  const removeSkill = (skill) => {
    setForm(p => ({ ...p, skills: p.skills.filter(s => s !== skill) }));
  };

  if (!userProfile) {
    return (
      <div className="page-container">
        <LoadingSkeleton type="profile" />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="li-card p-5 mb-4">
        <h1 className="section-title">✏️ Edit Profile</h1>
        <p className="section-subtitle">Update your farmer profile</p>
      </div>

      <form onSubmit={handleSubmit} className="li-card p-5 space-y-5">
        {/* Avatar preview */}
        <div className="flex items-center gap-4">
          <img
            src={form.profilePhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(form.name || 'F')}&background=16a34a&color=fff&size=200`}
            alt="" className="w-16 h-16 rounded-full object-cover border-2 border-gray-200" />
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-600 mb-1">Profile Photo URL</label>
            <input type="url" value={form.profilePhoto}
              onChange={(e) => setForm(p => ({ ...p, profilePhoto: e.target.value }))}
              className="input-field !text-sm" placeholder="https://..." />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
            <input type="text" value={form.name}
              onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))}
              className="input-field" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Experience (years)</label>
            <input type="number" value={form.experience}
              onChange={(e) => setForm(p => ({ ...p, experience: Number(e.target.value) }))}
              className="input-field" min="0" max="60" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Region / District</label>
            <input type="text" value={form.region}
              onChange={(e) => setForm(p => ({ ...p, region: e.target.value }))}
              className="input-field" placeholder="e.g., Nashik" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">State</label>
            <select value={form.state}
              onChange={(e) => setForm(p => ({ ...p, state: e.target.value }))}
              className="input-field">
              <option value="">Select state</option>
              {indianStates.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Bio</label>
          <textarea value={form.bio}
            onChange={(e) => setForm(p => ({ ...p, bio: e.target.value }))}
            className="input-field resize-none" rows={3}
            placeholder="Tell the community about yourself..." />
        </div>

        {/* Crops */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-2">Crops Grown</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {form.cropsGrown.map(crop => (
              <span key={crop} className="chip chip-active">
                🌱 {crop}
                <button type="button" onClick={() => removeCrop(crop)}
                  className="ml-1 text-white/80 hover:text-white text-xs">✕</button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <select value={newCrop} onChange={(e) => setNewCrop(e.target.value)}
              className="input-field !py-1.5 !text-xs flex-1">
              <option value="">Add a crop...</option>
              {cropCategories.filter(c => !form.cropsGrown.includes(c.label)).map(c => (
                <option key={c.id} value={c.label}>{c.emoji} {c.label}</option>
              ))}
            </select>
            <button type="button" onClick={addCrop} className="btn-ghost !py-1.5 !px-3 !text-xs">+ Add</button>
          </div>
        </div>

        {/* Skills */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-2">Skills & Techniques</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {form.skills.map(skill => (
              <span key={skill} className="chip chip-inactive">
                ⚡ {skill}
                <button type="button" onClick={() => removeSkill(skill)}
                  className="ml-1 text-gray-500 hover:text-gray-700 text-xs">✕</button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input type="text" value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); }}}
              className="input-field !py-1.5 !text-xs flex-1"
              placeholder="e.g., Drip Irrigation, Organic Farming..." />
            <button type="button" onClick={addSkill} className="btn-ghost !py-1.5 !px-3 !text-xs">+ Add</button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <button type="button" onClick={() => navigate(-1)} className="btn-ghost">Cancel</button>
          <button type="submit" disabled={saving || !form.name.trim()}
            className="btn-primary flex-1 disabled:opacity-40">
            {saving ? '⏳ Saving...' : '💾 Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
