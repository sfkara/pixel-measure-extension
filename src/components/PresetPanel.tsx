import React, { useState } from 'react';
import { presets, categories, Preset } from '../data/presets';

interface PresetPanelProps {
  onSelect: (preset: Preset) => void;
  selected: Preset | null;
}

const PresetPanel: React.FC<PresetPanelProps> = ({ onSelect, selected }) => {
  const [activeCategory, setActiveCategory] = useState<string>('desktop');

  const filtered = presets.filter(p => p.category === activeCategory);

  return (
    <div style={{ background: '#fff', borderTop: '1px solid #e0e0e0' }}>
      {/* Category tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid #e0e0e0', overflowX: 'auto' }}>
        {categories.map(cat => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            style={{
              flex: '0 0 auto',
              padding: '8px 14px',
              border: 'none',
              borderBottom: activeCategory === cat.key ? '2px solid #4f8ef7' : '2px solid transparent',
              background: 'none',
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: activeCategory === cat.key ? 700 : 400,
              color: activeCategory === cat.key ? '#4f8ef7' : '#666',
              whiteSpace: 'nowrap',
            }}
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>

      {/* Preset list */}
      <div style={{ maxHeight: 180, overflowY: 'auto', padding: '6px 8px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {filtered.map(preset => {
          const isSelected = selected?.label === preset.label;
          return (
            <button
              key={preset.label}
              onClick={() => onSelect(preset)}
              title={`${preset.width} × ${preset.height}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 10px',
                borderRadius: 8,
                border: isSelected ? '2px solid #4f8ef7' : '1px solid #ddd',
                background: isSelected ? '#eef3ff' : '#fafafa',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: isSelected ? 700 : 400,
                color: isSelected ? '#4f8ef7' : '#333',
                transition: 'all 0.15s',
              }}
            >
              <span>{preset.icon}</span>
              <span>{preset.label}</span>
              <span style={{ color: '#999', fontSize: 10 }}>{preset.width}×{preset.height}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default PresetPanel;
