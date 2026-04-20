import React from 'react';

interface MeasurementDisplayProps {
  width: number;
  height: number;
  presetLabel?: string;
}

const MeasurementDisplay: React.FC<MeasurementDisplayProps> = ({ width, height, presetLabel }) => {
  const ratio = width > 0 && height > 0 ? (width / height).toFixed(2) : '—';

  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'stretch' }}>
      <div style={{ flex: 1, background: '#eef3ff', borderRadius: 8, padding: '10px 14px', textAlign: 'center' }}>
        <div style={{ fontSize: 11, color: '#888', marginBottom: 2 }}>WIDTH</div>
        <div style={{ fontSize: 22, fontWeight: 800, color: '#4f8ef7' }}>{width}</div>
        <div style={{ fontSize: 11, color: '#aaa' }}>px</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', color: '#bbb', fontSize: 18 }}>×</div>
      <div style={{ flex: 1, background: '#eef3ff', borderRadius: 8, padding: '10px 14px', textAlign: 'center' }}>
        <div style={{ fontSize: 11, color: '#888', marginBottom: 2 }}>HEIGHT</div>
        <div style={{ fontSize: 22, fontWeight: 800, color: '#4f8ef7' }}>{height}</div>
        <div style={{ fontSize: 11, color: '#aaa' }}>px</div>
      </div>
      <div style={{ flex: 1, background: '#f5f5f5', borderRadius: 8, padding: '10px 14px', textAlign: 'center' }}>
        <div style={{ fontSize: 11, color: '#888', marginBottom: 2 }}>RATIO</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#555' }}>{ratio}</div>
        {presetLabel && <div style={{ fontSize: 10, color: '#4f8ef7', marginTop: 2 }}>📐 {presetLabel}</div>}
      </div>
    </div>
  );
};

export default MeasurementDisplay;