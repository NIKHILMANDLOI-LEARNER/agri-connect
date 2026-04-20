import { useRef, useEffect, useState } from 'react';
import { useDiagnosis } from '../hooks/useDiagnosis';
import { useLanguage } from '../context/LanguageContext';
import SymptomChip from '../components/SymptomChip';
import DiagnosisResultCard from '../components/DiagnosisResultCard';
import DiagnosisHistory from '../components/DiagnosisHistory';
import { symptoms } from '../utils/symptoms';
import { cropCategories, growthStages, weatherConditions, spreadPatterns } from '../utils/cropCategories';

export default function CropDoctor() {
  const {
    formData, setFormData,
    selectedSymptoms, handleSymptomToggle, symptomSummary,
    isLoading, streamText, parsedResult,
    history, historyLoading,
    runDiagnosis, resetForm, resultRef,
  } = useDiagnosis();
  const { t } = useLanguage();

  const descRef = useRef(null);
  const fileInputRef = useRef(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    if (descRef.current) descRef.current.focus();
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be less than 5MB');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
      setUploadedImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setUploadedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRunDiagnosis = () => {
    // Pass the uploaded image to the diagnosis hook
    if (uploadedImage) {
      setFormData(prev => ({ ...prev, imageBase64: uploadedImage }));
    }
    runDiagnosis();
  };

  const canSubmit = formData.crop && (selectedSymptoms.length > 0 || uploadedImage) && !isLoading;

  return (
    <div className="page-container">
      <div className="li-card p-5 mb-4">
        <h1 className="section-title">🔬 {t('aiDiagnostic')}</h1>
        <p className="section-subtitle">{t('diagSubtitle')}</p>
      </div>

      <div className="li-card p-4 mb-4 border-l-4 border-l-amber-400">
        <p className="text-xs text-gray-600">
          <strong>⚠️</strong> {t('disclaimer')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          {/* Crop Details */}
          <div className="li-card p-5">
            <h3 className="font-semibold text-gray-900 text-sm mb-4">🌱 {t('cropDetails')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Crop Type *</label>
                <select value={formData.crop}
                  onChange={(e) => setFormData(p => ({ ...p, crop: e.target.value }))}
                  className="input-field" required>
                  <option value="">Select crop</option>
                  {cropCategories.map(c => <option key={c.id} value={c.label}>{c.emoji} {c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Growth Stage</label>
                <select value={formData.stage}
                  onChange={(e) => setFormData(p => ({ ...p, stage: e.target.value }))}
                  className="input-field">
                  <option value="">Select stage</option>
                  {growthStages.map(s => <option key={s.id} value={s.label}>{s.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Weather</label>
                <select value={formData.weatherCondition}
                  onChange={(e) => setFormData(p => ({ ...p, weatherCondition: e.target.value }))}
                  className="input-field">
                  <option value="">Select weather</option>
                  {weatherConditions.map(w => <option key={w.id} value={w.label}>{w.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Spread Pattern</label>
                <select value={formData.spreadPattern}
                  onChange={(e) => setFormData(p => ({ ...p, spreadPattern: e.target.value }))}
                  className="input-field">
                  <option value="">Select pattern</option>
                  {spreadPatterns.map(s => <option key={s.id} value={s.label}>{s.label}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Photo Upload */}
          <div className="li-card p-5">
            <h3 className="font-semibold text-gray-900 text-sm mb-3">📷 {t('uploadPhoto')}</h3>
            {imagePreview ? (
              <div className="relative">
                <img src={imagePreview} alt="Uploaded crop"
                  className="w-full max-h-[240px] object-cover rounded-lg border border-gray-200" />
                <button onClick={removeImage}
                  className="absolute top-2 right-2 w-7 h-7 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-gray-600 shadow-md transition-colors">
                  ✕
                </button>
                <div className="mt-2 flex items-center gap-2 text-xs text-green-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
                  Photo uploaded — AI will analyze this image
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-200 hover:border-primary-300 rounded-lg p-6 text-center cursor-pointer transition-colors group"
                onClick={() => fileInputRef.current?.click()}>
                <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">📸</div>
                <p className="text-sm text-gray-600 font-medium">Click to upload a photo of your crop</p>
                <p className="text-[11px] text-gray-400 mt-1">JPG, PNG — Max 5MB</p>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
              onChange={handleImageUpload} />
          </div>

          {/* Symptoms */}
          <div className="li-card p-5">
            <h3 className="font-semibold text-gray-900 text-sm mb-1">🔍 {t('selectSymptoms')} {uploadedImage ? '' : '*'}</h3>
            <p className="text-xs text-gray-500 mb-3">
              Select all symptoms you observe
              {selectedSymptoms.length > 0 && (
                <span className="ml-1 text-primary-600 font-semibold">({selectedSymptoms.length} selected)</span>
              )}
            </p>
            <div className="flex flex-wrap gap-2">
              {symptoms.map(symptom => (
                <SymptomChip key={symptom.id} symptom={symptom}
                  isSelected={selectedSymptoms.includes(symptom.label)}
                  onToggle={handleSymptomToggle} />
              ))}
            </div>
            {symptomSummary && (
              <p className="text-[11px] text-gray-400 mt-3 italic">Selected: {symptomSummary}</p>
            )}
          </div>

          {/* Additional */}
          <div className="li-card p-5">
            <h3 className="font-semibold text-gray-900 text-sm mb-2">📝 {t('additionalDetails')}</h3>
            <textarea ref={descRef} value={formData.additionalDesc}
              onChange={(e) => setFormData(p => ({ ...p, additionalDesc: e.target.value }))}
              className="input-field resize-none" rows={3}
              placeholder="When did it start? How fast is it spreading?" />
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <button onClick={handleRunDiagnosis} disabled={!canSubmit}
              className="btn-primary flex-1 !py-3 disabled:opacity-40">
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  {t('analyzing')}
                </span>
              ) : `🔬 ${t('runDiagnostic')}`}
            </button>
            {(streamText || selectedSymptoms.length > 0 || uploadedImage) && (
              <button onClick={() => { resetForm(); removeImage(); }} className="btn-secondary">
                {t('reset')}
              </button>
            )}
          </div>

          {streamText && (
            <div ref={resultRef}>
              <DiagnosisResultCard streamText={streamText} parsedResult={parsedResult} isLoading={isLoading} />
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <DiagnosisHistory history={history} loading={historyLoading} />
        </div>
      </div>
    </div>
  );
}
