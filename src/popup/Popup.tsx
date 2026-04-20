import React, { useEffect, useState } from 'react';
import Rectangle from '../components/Rectangle';
import MeasurementDisplay from '../components/MeasurementDisplay';
import PresetPanel from '../components/PresetPanel';
import Ruler from '../components/Ruler';
import { Preset } from '../data/presets';
import { useTheme } from '../context/ThemeContext';
import {
  FavoriteRecord,
  MeasurementRecord,
  addHistoryRecord,
  clearHistory,
  exportHistoryAsCsv,
  exportHistoryAsJson,
  isFavoriteSize,
  loadFavorites,
  loadHistory,
  removeFavoriteSize,
  removeHistoryRecord,
  toggleFavoriteSize,
} from '../utils/history';

interface RectData {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface InspectorInfo {
  tag: string;
  width: number;
  height: number;
}

const injectPageMeasurer = () => {
  const OVERLAY_ID = 'pixel-measure-page-overlay';

  const existing = document.getElementById(OVERLAY_ID);
  if (existing) {
    existing.remove();
    return;
  }

  const overlay = document.createElement('div');
  overlay.id = OVERLAY_ID;
  overlay.style.position = 'fixed';
  overlay.style.inset = '0';
  overlay.style.zIndex = '2147483647';
  overlay.style.cursor = 'crosshair';
  overlay.style.background = 'rgba(79, 142, 247, 0.06)';
  overlay.style.userSelect = 'none';

  const hint = document.createElement('div');
  hint.textContent = 'Drag to measure • ESC to close';
  hint.style.position = 'fixed';
  hint.style.top = '12px';
  hint.style.right = '12px';
  hint.style.padding = '6px 10px';
  hint.style.borderRadius = '8px';
  hint.style.background = 'rgba(18, 18, 24, 0.88)';
  hint.style.color = '#ffffff';
  hint.style.font = '600 12px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif';
  overlay.appendChild(hint);

  const rectEl = document.createElement('div');
  rectEl.style.position = 'absolute';
  rectEl.style.border = '2px solid #4f8ef7';
  rectEl.style.background = 'rgba(79, 142, 247, 0.15)';
  rectEl.style.display = 'none';
  overlay.appendChild(rectEl);

  const label = document.createElement('div');
  label.style.position = 'absolute';
  label.style.padding = '4px 8px';
  label.style.borderRadius = '6px';
  label.style.background = '#4f8ef7';
  label.style.color = '#fff';
  label.style.font = '700 12px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif';
  label.style.whiteSpace = 'nowrap';
  label.style.display = 'none';
  overlay.appendChild(label);

  let drawing = false;
  let startX = 0;
  let startY = 0;

  const updateRect = (clientX: number, clientY: number) => {
    const x = Math.min(startX, clientX);
    const y = Math.min(startY, clientY);
    const width = Math.abs(clientX - startX);
    const height = Math.abs(clientY - startY);

    rectEl.style.display = 'block';
    rectEl.style.left = `${x}px`;
    rectEl.style.top = `${y}px`;
    rectEl.style.width = `${width}px`;
    rectEl.style.height = `${height}px`;

    label.style.display = width > 4 && height > 4 ? 'block' : 'none';
    label.textContent = `${Math.round(width)} x ${Math.round(height)} px`;
    label.style.left = `${x + width + 8}px`;
    label.style.top = `${y - 6}px`;
  };

  const handleMouseDown = (event: MouseEvent) => {
    drawing = true;
    startX = event.clientX;
    startY = event.clientY;
    updateRect(event.clientX, event.clientY);
  };

  const handleMouseMove = (event: MouseEvent) => {
    if (!drawing) return;
    updateRect(event.clientX, event.clientY);
  };

  const handleMouseUp = () => {
    drawing = false;
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      overlay.remove();
      window.removeEventListener('keydown', handleKeyDown, true);
    }
  };

  overlay.addEventListener('mousedown', handleMouseDown, true);
  overlay.addEventListener('mousemove', handleMouseMove, true);
  overlay.addEventListener('mouseup', handleMouseUp, true);
  window.addEventListener('keydown', handleKeyDown, true);

  document.body.appendChild(overlay);
};

const rgbStringToHex = (input: string) => {
  const match = input.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!match) return '#000000';
  const [, r, g, b] = match;

  const toTwoHex = (value: string) => {
    const hex = Number(value).toString(16).toUpperCase();
    return hex.length === 1 ? `0${hex}` : hex;
  };

  return `#${[r, g, b]
    .map((value) => toTwoHex(value))
    .join('')}`;
};

const Popup: React.FC = () => {
  const { colors, isDark, toggleTheme } = useTheme();
  const [active, setActive] = useState(false);
  const [rect, setRect] = useState<RectData | null>(null);
  const [rectCount, setRectCount] = useState(0);
  const [clearSignal, setClearSignal] = useState(0);
  const [selectedPreset, setSelectedPreset] = useState<Preset | null>(null);
  const [tab, setTab] = useState<'draw' | 'presets' | 'history'>('draw');
  const [snapGridSize, setSnapGridSize] = useState<0 | 8 | 16>(0);
  const [baseFontSize, setBaseFontSize] = useState(16);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [zoomLoading, setZoomLoading] = useState(true);
  const [showRuler, setShowRuler] = useState(true);
  const [colorPickerMode, setColorPickerMode] = useState(false);
  const [inspectorMode, setInspectorMode] = useState(false);
  const [pickedColorHex, setPickedColorHex] = useState('#000000');
  const [pickedColorRgb, setPickedColorRgb] = useState('rgb(0, 0, 0)');
  const [pickedPoint, setPickedPoint] = useState<{ x: number; y: number } | null>(null);
  const [inspectorInfo, setInspectorInfo] = useState<InspectorInfo | null>(null);
  const [history, setHistory] = useState<MeasurementRecord[]>([]);
  const [favorites, setFavorites] = useState<FavoriteRecord[]>([]);
  const [injectingOverlay, setInjectingOverlay] = useState(false);
  const [pageMeasureMessage, setPageMeasureMessage] = useState<string | null>(null);

  useEffect(() => {
    setHistory(loadHistory());
    setFavorites(loadFavorites());
  }, []);

  useEffect(() => {
    const browserChrome = (globalThis as { chrome?: any }).chrome;
    const canUseChromeApi = !!browserChrome?.tabs;

    if (!canUseChromeApi) {
      setZoomLevel(1);
      setZoomLoading(false);
      return;
    }

    const updateZoom = () => {
      browserChrome.tabs.query({ active: true, currentWindow: true }, (tabs: Array<{ id?: number }>) => {
        const activeTabId = tabs[0] && typeof tabs[0].id === 'number' ? tabs[0].id : undefined;

        if (typeof activeTabId !== 'number') {
          setZoomLoading(false);
          return;
        }

        browserChrome.tabs.getZoom(activeTabId, (zoomFactor: number) => {
          if (browserChrome.runtime.lastError || typeof zoomFactor !== 'number') {
            setZoomLoading(false);
            return;
          }

          setZoomLevel(zoomFactor);
          setZoomLoading(false);
        });
      });
    };

    updateZoom();
    const timer = window.setInterval(updateZoom, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const handlePresetSelect = (preset: Preset) => {
    setSelectedPreset(preset);
    const nextRect = { x: 0, y: 0, width: preset.width, height: preset.height };
    setRect(nextRect);
    setHistory(addHistoryRecord(nextRect));
  };

  const saveMeasurementToHistory = (measurement: RectData) => {
    setHistory(addHistoryRecord({
      width: Math.round(measurement.width),
      height: Math.round(measurement.height),
      x: Math.round(measurement.x),
      y: Math.round(measurement.y),
    }));
  };

  const displayWidth = rect ? Math.round(rect.width) : 0;
  const displayHeight = rect ? Math.round(rect.height) : 0;
  const displayX = rect ? Math.round(rect.x) : 0;
  const displayY = rect ? Math.round(rect.y) : 0;

  const safeBaseFontSize = baseFontSize > 0 ? baseFontSize : 16;
  const toRemOrEm = (pxValue: number) => (pxValue / safeBaseFontSize).toFixed(4).replace(/\.?0+$/, '');
  const widthRem = toRemOrEm(displayWidth);
  const heightRem = toRemOrEm(displayHeight);
  const widthEm = toRemOrEm(displayWidth);
  const heightEm = toRemOrEm(displayHeight);
  const cssOutput = [
    `width: ${displayWidth}px;`,
    `height: ${displayHeight}px;`,
    `width: ${widthRem}rem;`,
    `height: ${heightRem}rem;`,
    `width: ${widthEm}em;`,
    `height: ${heightEm}em;`,
  ].join(' ');

  const matchedPreset = selectedPreset &&
    displayWidth === selectedPreset.width &&
    displayHeight === selectedPreset.height
    ? selectedPreset.label
    : undefined;

  const isCurrentFavorite = displayWidth > 0 && displayHeight > 0
    ? isFavoriteSize(favorites, displayWidth, displayHeight)
    : false;

  const handleMeasureOnPage = () => {
    const browserChrome = (globalThis as { chrome?: any }).chrome;

    if (!browserChrome?.tabs || !browserChrome?.scripting) {
      setPageMeasureMessage('Chrome API is not available in this context.');
      return;
    }

    setPageMeasureMessage(null);
    setInjectingOverlay(true);

    browserChrome.tabs.query({ active: true, currentWindow: true }, (tabs: Array<{ id?: number; url?: string }>) => {
      const activeTabId = tabs[0] && typeof tabs[0].id === 'number' ? tabs[0].id : undefined;
      const activeTabUrl = tabs[0]?.url || '';

      if (typeof activeTabId !== 'number') {
        setPageMeasureMessage('Could not find an active tab to inject.');
        setInjectingOverlay(false);
        return;
      }

      const blockedPrefixes = ['chrome://', 'chrome-extension://', 'edge://', 'about:', 'view-source:', 'devtools://'];
      const isBlockedUrl = blockedPrefixes.some((prefix) => activeTabUrl.startsWith(prefix));

      if (isBlockedUrl) {
        setPageMeasureMessage('This page is protected by Chrome. Open a normal website (http/https) and try again.');
        setInjectingOverlay(false);
        return;
      }

      browserChrome.scripting.executeScript(
        {
          target: { tabId: activeTabId },
          func: injectPageMeasurer,
        },
        () => {
          const error = browserChrome.runtime?.lastError;
          if (error) {
            setPageMeasureMessage(error.message || 'Could not inject overlay on this page.');
          } else {
            setPageMeasureMessage('Page overlay toggled. Use ESC on page to close.');
          }
          setInjectingOverlay(false);
        },
      );
    });
  };

  const effectiveDrawingActive = active && !colorPickerMode;

  const handleDrawAreaClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!colorPickerMode) return;

    const target = event.target as HTMLElement;
    const computed = window.getComputedStyle(target);
    const rgb = computed.backgroundColor && computed.backgroundColor !== 'rgba(0, 0, 0, 0)'
      ? computed.backgroundColor
      : computed.color || 'rgb(0, 0, 0)';

    setPickedColorRgb(rgb);
    setPickedColorHex(rgbStringToHex(rgb));
    setPickedPoint({ x: event.nativeEvent.offsetX, y: event.nativeEvent.offsetY });
  };

  const handleDrawAreaMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!inspectorMode) return;

    const target = event.target as HTMLElement;
    const bounds = target.getBoundingClientRect();

    setInspectorInfo({
      tag: target.tagName.toLowerCase(),
      width: Math.round(bounds.width),
      height: Math.round(bounds.height),
    });
  };

  return (
    <div style={{ fontFamily: 'sans-serif', width: 420, background: colors.bg, transition: 'background 0.2s' }}>
      {/* Header */}
      <div style={{ background: colors.headerBg, color: colors.headerText, padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontWeight: 700, fontSize: 16 }}>📐 Pixel Measure</span>
          <span style={{ fontSize: 11, opacity: 0.92 }}>
            Zoom: {zoomLoading ? '...' : `${Math.round(zoomLevel * 100)}%`}
          </span>
          <span style={{ fontSize: 11, opacity: 0.92 }}>
            Measurements: {rectCount}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {/* Dark mode toggle */}
          <button
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            style={{
              background: 'rgba(255,255,255,0.15)',
              border: 'none',
              borderRadius: 20,
              padding: '4px 10px',
              cursor: 'pointer',
              fontSize: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              color: colors.headerText,
              transition: 'background 0.2s',
            }}
          >
            {isDark ? '☀️' : '🌙'}
          </button>
          <button
            onClick={() => {
              setActive((a) => !a);
              setRect(null);
              setSelectedPreset(null);
              setClearSignal((v) => v + 1);
            }}
            style={{ background: active ? colors.buttonDanger : '#fff', color: active ? '#fff' : colors.accent, border: 'none', borderRadius: 6, padding: '4px 12px', cursor: 'pointer', fontWeight: 600 }}
          >
            {active ? '⏹ Stop' : '▶ Start'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: `2px solid ${colors.border}`, background: colors.surface }}>
        {(['draw', 'presets', 'history'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1,
              padding: '9px 0',
              border: 'none',
              borderBottom: tab === t ? `2px solid ${colors.accent}` : '2px solid transparent',
              background: 'none',
              cursor: 'pointer',
              fontWeight: tab === t ? 700 : 400,
              color: tab === t ? colors.accent : colors.textSub,
              fontSize: 13,
              marginBottom: -2,
            }}
          >
            {t === 'draw' ? '✏️ Draw' : t === 'presets' ? '📋 Presets' : '🕘 History'}
          </button>
        ))}
      </div>

      {tab === 'draw' && (
        <>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 12px',
              background: colors.surface,
              borderBottom: `1px solid ${colors.border}`,
            }}
          >
            <span style={{ fontSize: 12, color: colors.textSub, fontWeight: 600 }}>Snap to grid</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                onClick={handleMeasureOnPage}
                disabled={injectingOverlay}
                style={{
                  border: `1px solid ${colors.accent}`,
                  background: colors.accentLight,
                  color: colors.accent,
                  borderRadius: 6,
                  padding: '3px 8px',
                  fontSize: 12,
                  cursor: injectingOverlay ? 'not-allowed' : 'pointer',
                  fontWeight: 700,
                  opacity: injectingOverlay ? 0.6 : 1,
                }}
              >
                {injectingOverlay ? 'Opening...' : 'Measure On Page'}
              </button>
              {[0, 8, 16].map((size) => {
                const selected = snapGridSize === size;

                return (
                  <button
                    key={size}
                    onClick={() => setSnapGridSize(size as 0 | 8 | 16)}
                    style={{
                      border: `1px solid ${selected ? colors.accent : colors.border}`,
                      background: selected ? colors.accentLight : colors.surfaceAlt,
                      color: selected ? colors.accent : colors.textSub,
                      borderRadius: 6,
                      padding: '3px 8px',
                      fontSize: 12,
                      cursor: 'pointer',
                      fontWeight: 700,
                    }}
                  >
                    {size === 0 ? 'Off' : `${size}px`}
                  </button>
                );
              })}
            </div>
          </div>
          {pageMeasureMessage && (
            <div
              style={{
                padding: '6px 12px',
                background: colors.surfaceAlt,
                color: colors.textSub,
                borderBottom: `1px solid ${colors.border}`,
                fontSize: 11,
              }}
            >
              {pageMeasureMessage}
            </div>
          )}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              background: colors.surface,
              borderBottom: `1px solid ${colors.border}`,
              flexWrap: 'wrap',
            }}
          >
            <button
              onClick={() => setShowRuler((v) => !v)}
              style={{ padding: '4px 8px', borderRadius: 6, border: `1px solid ${showRuler ? colors.accent : colors.border}`, background: showRuler ? colors.accentLight : colors.surfaceAlt, color: showRuler ? colors.accent : colors.textSub, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              Ruler
            </button>
            <button
              onClick={() => {
                setColorPickerMode((v) => !v);
                setInspectorMode(false);
              }}
              style={{ padding: '4px 8px', borderRadius: 6, border: `1px solid ${colorPickerMode ? colors.accent : colors.border}`, background: colorPickerMode ? colors.accentLight : colors.surfaceAlt, color: colorPickerMode ? colors.accent : colors.textSub, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              Color Picker
            </button>
            <button
              onClick={() => {
                setInspectorMode((v) => !v);
                setColorPickerMode(false);
              }}
              style={{ padding: '4px 8px', borderRadius: 6, border: `1px solid ${inspectorMode ? colors.accent : colors.border}`, background: inspectorMode ? colors.accentLight : colors.surfaceAlt, color: inspectorMode ? colors.accent : colors.textSub, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
            >
              Inspector
            </button>
          </div>
          <div
            style={{ position: 'relative', width: '100%', height: 220, background: active ? colors.canvasActive : colors.canvasIdle, borderBottom: `1px solid ${colors.border}` }}
            onClick={handleDrawAreaClick}
            onMouseMove={handleDrawAreaMouseMove}
          >
          {!active && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: colors.textMuted, fontSize: 13, gap: 6 }}>
              <span style={{ fontSize: 28 }}>🖱️</span>
              Press <strong style={{ color: colors.textSub }}>Start</strong> and drag to measure
            </div>
          )}
          {showRuler && <Ruler width={420} height={220} />}
          <Rectangle
            active={effectiveDrawingActive}
            snapGridSize={snapGridSize}
            clearSignal={clearSignal}
            onRectsChange={(rects) => setRectCount(rects.length)}
            onRectFinalized={saveMeasurementToHistory}
            onUpdate={(r) => { setRect(r); setSelectedPreset(null); }}
          />
          </div>
        </>
      )}

      {tab === 'presets' && (
        <PresetPanel onSelect={handlePresetSelect} selected={selectedPreset} />
      )}

      {tab === 'history' && (
        <div style={{ padding: '12px 16px', display: 'grid', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => exportHistoryAsJson(history)}
              disabled={history.length === 0}
              style={{
                flex: 1,
                padding: '7px 8px',
                background: colors.surfaceAlt,
                color: colors.textSub,
                border: `1px solid ${colors.border}`,
                borderRadius: 8,
                cursor: history.length === 0 ? 'not-allowed' : 'pointer',
                opacity: history.length === 0 ? 0.5 : 1,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              Export JSON
            </button>
            <button
              onClick={() => exportHistoryAsCsv(history)}
              disabled={history.length === 0}
              style={{
                flex: 1,
                padding: '7px 8px',
                background: colors.surfaceAlt,
                color: colors.textSub,
                border: `1px solid ${colors.border}`,
                borderRadius: 8,
                cursor: history.length === 0 ? 'not-allowed' : 'pointer',
                opacity: history.length === 0 ? 0.5 : 1,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              Export CSV
            </button>
          </div>

          <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 8, padding: '8px 10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: colors.textSub, fontWeight: 700 }}>Last 10 Measurements</span>
              <button
                onClick={() => setHistory(clearHistory())}
                style={{ border: 'none', background: 'transparent', color: colors.accent, cursor: 'pointer', fontSize: 12, fontWeight: 700 }}
              >
                Clear
              </button>
            </div>
            {history.length === 0 ? (
              <div style={{ fontSize: 12, color: colors.textMuted }}>No history yet.</div>
            ) : (
              <div style={{ display: 'grid', gap: 6, maxHeight: 140, overflowY: 'auto' }}>
                {history.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      border: `1px solid ${colors.border}`,
                      borderRadius: 6,
                      padding: '6px 8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ fontSize: 12, color: colors.text }}>
                      {item.width}x{item.height} at ({item.x}, {item.y})
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => setRect({ x: item.x, y: item.y, width: item.width, height: item.height })}
                        style={{ border: 'none', background: 'transparent', color: colors.accent, cursor: 'pointer', fontSize: 12, fontWeight: 700 }}
                      >
                        Use
                      </button>
                      <button
                        onClick={() => setHistory(removeHistoryRecord(item.id))}
                        style={{ border: 'none', background: 'transparent', color: colors.textMuted, cursor: 'pointer', fontSize: 12, fontWeight: 700 }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 8, padding: '8px 10px' }}>
            <div style={{ fontSize: 12, color: colors.textSub, fontWeight: 700, marginBottom: 8 }}>Favorite Sizes</div>
            {favorites.length === 0 ? (
              <div style={{ fontSize: 12, color: colors.textMuted }}>No favorites yet.</div>
            ) : (
              <div style={{ display: 'grid', gap: 6, maxHeight: 120, overflowY: 'auto' }}>
                {favorites.map((item) => (
                  <div
                    key={item.key}
                    style={{
                      border: `1px solid ${colors.border}`,
                      borderRadius: 6,
                      padding: '6px 8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ fontSize: 12, color: colors.text }}>{item.width}x{item.height}</div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => setRect({ x: 0, y: 0, width: item.width, height: item.height })}
                        style={{ border: 'none', background: 'transparent', color: colors.accent, cursor: 'pointer', fontSize: 12, fontWeight: 700 }}
                      >
                        Use
                      </button>
                      <button
                        onClick={() => setFavorites(removeFavoriteSize(item.key))}
                        style={{ border: 'none', background: 'transparent', color: colors.textMuted, cursor: 'pointer', fontSize: 12, fontWeight: 700 }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Measurement display */}
      {tab !== 'history' && (
      <div style={{ padding: '12px 16px' }}>
        {rect && (displayWidth > 0 || displayHeight > 0) ? (
          <>
            <MeasurementDisplay
              width={displayWidth}
              height={displayHeight}
              presetLabel={matchedPreset}
            />
            <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
              <div
                style={{
                  background: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 8,
                  padding: '8px 10px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: 12, color: colors.textSub, fontWeight: 600 }}>Top-left (X, Y)</span>
                <span style={{ fontSize: 12, color: colors.text, fontWeight: 700 }}>
                  X: {displayX}px, Y: {displayY}px
                </span>
              </div>

              <div
                style={{
                  background: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 8,
                  padding: '8px 10px',
                }}
              >
                <div style={{ fontSize: 12, color: colors.textSub, fontWeight: 600, marginBottom: 6 }}>Color Picker</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 16, height: 16, borderRadius: 4, background: pickedColorHex, border: `1px solid ${colors.border}`, display: 'inline-block' }} />
                    <span style={{ fontSize: 12, color: colors.text }}>{pickedColorHex}</span>
                    <span style={{ fontSize: 12, color: colors.textSub }}>{pickedColorRgb}</span>
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(pickedColorHex)}
                    style={{ border: `1px solid ${colors.border}`, background: colors.surfaceAlt, color: colors.textSub, borderRadius: 6, padding: '4px 8px', cursor: 'pointer', fontSize: 11, fontWeight: 700 }}
                  >
                    Copy
                  </button>
                </div>
                {pickedPoint && (
                  <div style={{ fontSize: 11, color: colors.textMuted, marginTop: 6 }}>
                    Picked at x:{pickedPoint.x}, y:{pickedPoint.y}
                  </div>
                )}
              </div>

              <div
                style={{
                  background: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 8,
                  padding: '8px 10px',
                }}
              >
                <div style={{ fontSize: 12, color: colors.textSub, fontWeight: 600, marginBottom: 6 }}>Element Inspector</div>
                {inspectorInfo ? (
                  <div style={{ fontSize: 12, color: colors.text }}>
                    &lt;{inspectorInfo.tag}&gt; - {inspectorInfo.width}px x {inspectorInfo.height}px
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: colors.textMuted }}>
                    Enable Inspector and move cursor in draw area.
                  </div>
                )}
              </div>

              <div
                style={{
                  background: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 8,
                  padding: '8px 10px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: colors.textSub, fontWeight: 600 }}>px to rem/em</span>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: colors.textSub }}>
                    Base
                    <input
                      type="number"
                      min={1}
                      value={baseFontSize}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        setBaseFontSize(Number.isFinite(next) && next > 0 ? next : 16);
                      }}
                      style={{
                        width: 52,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 6,
                        padding: '2px 6px',
                        background: colors.surfaceAlt,
                        color: colors.text,
                        fontSize: 12,
                      }}
                    />
                    px
                  </label>
                </div>
                <div style={{ fontSize: 12, color: colors.text }}>
                  width: {displayWidth}px = {widthRem}rem = {widthEm}em
                </div>
                <div style={{ fontSize: 12, color: colors.text, marginTop: 4 }}>
                  height: {displayHeight}px = {heightRem}rem = {heightEm}em
                </div>
              </div>

              <div
                style={{
                  background: colors.surface,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 8,
                  padding: '8px 10px',
                }}
              >
                <div style={{ fontSize: 12, color: colors.textSub, fontWeight: 600, marginBottom: 6 }}>Auto CSS</div>
                <div
                  style={{
                    fontSize: 12,
                    color: colors.text,
                    background: colors.surfaceAlt,
                    borderRadius: 6,
                    padding: '8px',
                    wordBreak: 'break-word',
                    lineHeight: 1.5,
                  }}
                >
                  {`width: ${displayWidth}px; height: ${displayHeight}px;`}
                  <br />
                  {`width: ${widthRem}rem; height: ${heightRem}rem;`}
                  <br />
                  {`width: ${widthEm}em; height: ${heightEm}em;`}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', color: colors.textMuted, fontSize: 13, padding: '8px 0' }}>
            {tab === 'draw' ? 'Draw a rectangle to see measurements' : 'Select a preset to see its dimensions'}
          </div>
        )}
      </div>
      )}

      {/* Copy button */}
      {tab !== 'history' && rect && (displayWidth > 0 || displayHeight > 0) && (
        <div style={{ padding: '0 16px 12px', display: 'flex', gap: 8 }}>
          <button
            onClick={() => navigator.clipboard.writeText(`${displayWidth}x${displayHeight}`)}
            style={{ flex: 1, padding: '7px 0', background: colors.accent, color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13 }}
          >
            📋 Copy {displayWidth}×{displayHeight}
          </button>
          <button
            onClick={() => navigator.clipboard.writeText(cssOutput)}
            style={{ padding: '7px 10px', background: colors.surfaceAlt, color: colors.textSub, border: `1px solid ${colors.border}`, borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 12 }}
          >
            CSS
          </button>
          <button
            onClick={() => {
              setFavorites(toggleFavoriteSize(displayWidth, displayHeight));
            }}
            style={{ padding: '7px 10px', background: colors.surfaceAlt, color: isCurrentFavorite ? colors.accent : colors.textSub, border: `1px solid ${isCurrentFavorite ? colors.accent : colors.border}`, borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 12 }}
          >
            {isCurrentFavorite ? 'Unfav' : 'Fav'}
          </button>
          <button
            onClick={() => {
              setRect(null);
              setSelectedPreset(null);
              setClearSignal((v) => v + 1);
            }}
            style={{ padding: '7px 12px', background: colors.surfaceAlt, color: colors.textSub, border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};

export default Popup;