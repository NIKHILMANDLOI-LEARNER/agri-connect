import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { streamDiagnosis, parseDiagnosisResult } from '../services/claudeService';
import { saveDiagnosis, getDiagnosisHistory } from '../services/diagnosisService';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../services/firebase';

export function useDiagnosis() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    crop: '',
    stage: '',
    weatherCondition: '',
    spreadPattern: '',
    additionalDesc: '',
  });
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamText, setStreamText] = useState('');
  const [parsedResult, setParsedResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const resultRef = useRef(null);

  // Load diagnosis history on mount
  useEffect(() => {
    if (user?.uid) {
      loadHistory();
    } else {
      setHistoryLoading(false);
    }
  }, [user?.uid]);

  async function loadHistory() {
    setHistoryLoading(true);
    if (!isFirebaseConfigured) {
      setHistory([]);
      setHistoryLoading(false);
      return;
    }
    try {
      const data = await getDiagnosisHistory(user.uid);
      setHistory(data);
    } catch (err) {
      console.error('Error loading diagnosis history:', err);
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }

  const handleSymptomToggle = useCallback((symptomLabel) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptomLabel)
        ? prev.filter(s => s !== symptomLabel)
        : [...prev, symptomLabel]
    );
  }, []);

  // useMemo for formatted symptom summary string
  const symptomSummary = useMemo(() => {
    return selectedSymptoms.join(', ');
  }, [selectedSymptoms]);

  async function runDiagnosis() {
    if (!formData.crop || selectedSymptoms.length === 0) {
      return;
    }

    setIsLoading(true);
    setStreamText('');
    setParsedResult(null);

    try {
      const promptData = {
        crop: formData.crop,
        stage: formData.stage,
        weatherCondition: formData.weatherCondition,
        spreadPattern: formData.spreadPattern,
        symptoms: selectedSymptoms,
        additionalDesc: formData.additionalDesc,
      };

      const fullText = await streamDiagnosis(promptData, (text) => {
        setStreamText(text);
      });

      const parsed = parseDiagnosisResult(fullText);
      setParsedResult(parsed);

      // Scroll to result
      if (resultRef.current) {
        resultRef.current.scrollIntoView({ behavior: 'smooth' });
      }

      // Save to Firestore (only if configured)
      if (user?.uid && isFirebaseConfigured) {
        try {
          const savedDiagnosis = await saveDiagnosis(user.uid, {
            crop: formData.crop,
            stage: formData.stage,
            symptoms: selectedSymptoms,
            weatherCondition: formData.weatherCondition,
            spreadPattern: formData.spreadPattern,
            additionalDesc: formData.additionalDesc,
            diseaseIdentified: parsed.diseaseIdentified,
            severityLevel: parsed.severityLevel,
            fullResult: fullText,
          });
          setHistory(prev => [savedDiagnosis, ...prev.slice(0, 4)]);
        } catch (err) {
          console.error('Error saving diagnosis:', err);
        }
      } else if (user?.uid) {
        // Demo mode — add to local history
        const demoDiagnosis = {
          id: 'demo-diag-' + Date.now(),
          userId: user.uid,
          crop: formData.crop,
          stage: formData.stage,
          symptoms: selectedSymptoms,
          weatherCondition: formData.weatherCondition,
          spreadPattern: formData.spreadPattern,
          diseaseIdentified: parsed.diseaseIdentified,
          severityLevel: parsed.severityLevel,
          fullResult: fullText,
          createdAt: new Date(),
        };
        setHistory(prev => [demoDiagnosis, ...prev.slice(0, 4)]);
      }
    } catch (err) {
      console.error('Error running diagnosis:', err);
      setStreamText('An error occurred while diagnosing. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  function resetForm() {
    setFormData({ crop: '', stage: '', weatherCondition: '', spreadPattern: '', additionalDesc: '' });
    setSelectedSymptoms([]);
    setStreamText('');
    setParsedResult(null);
  }

  return {
    formData,
    setFormData,
    selectedSymptoms,
    handleSymptomToggle,
    symptomSummary,
    isLoading,
    streamText,
    parsedResult,
    history,
    historyLoading,
    runDiagnosis,
    resetForm,
    resultRef,
  };
}
