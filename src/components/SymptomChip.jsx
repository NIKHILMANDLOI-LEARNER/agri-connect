import { memo } from 'react';

const SymptomChip = memo(function SymptomChip({ symptom, isSelected, onToggle }) {
  return (
    <button
      type="button"
      onClick={() => onToggle(symptom.label)}
      className={`chip flex items-center gap-2 ${
        isSelected ? 'chip-active shadow-lg scale-105' : 'chip-inactive'
      } transition-all duration-200`}
      title={symptom.desc}
    >
      <span className="text-base">{symptom.emoji}</span>
      <span className="text-sm">{symptom.label}</span>
    </button>
  );
});

export default SymptomChip;
