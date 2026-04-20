import React, { useEffect, useRef, useState } from 'react';

interface RectData {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface RectangleProps {
  onUpdate?: (rect: RectData | null) => void;
  onRectFinalized?: (rect: RectData) => void;
  active?: boolean;
  snapGridSize?: 0 | 8 | 16;
  clearSignal?: number;
  onRectsChange?: (rects: RectData[]) => void;
}

interface StoredRect extends RectData {
  id: number;
}

const Rectangle: React.FC<RectangleProps> = ({
  onUpdate,
  onRectFinalized,
  active = true,
  snapGridSize = 0,
  clearSignal = 0,
  onRectsChange,
}) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [rects, setRects] = useState<StoredRect[]>([]);
  const [draftRect, setDraftRect] = useState<RectData | null>(null);
  const [hoveredRectId, setHoveredRectId] = useState<number | null>(null);
  const startRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(1);
  const guideRatios = [0.25, 0.5, 0.75];

  const snapValue = (value: number) => {
    if (!snapGridSize) return value;
    return Math.round(value / snapGridSize) * snapGridSize;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!active) return;
    const bounds = containerRef.current!.getBoundingClientRect();
    const startX = e.clientX - bounds.left;
    const startY = e.clientY - bounds.top;
    startRef.current = { x: snapValue(startX), y: snapValue(startY) };
    setHoveredRectId(null);
    setIsDrawing(true);
    setDraftRect({
      x: startRef.current.x,
      y: startRef.current.y,
      width: 0,
      height: 0,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!active) return;

    const bounds = containerRef.current!.getBoundingClientRect();
    const cx = snapValue(e.clientX - bounds.left);
    const cy = snapValue(e.clientY - bounds.top);

    if (!isDrawing) {
      const hovered = [...rects].reverse().find((rect) => (
        cx >= rect.x &&
        cx <= rect.x + rect.width &&
        cy >= rect.y &&
        cy <= rect.y + rect.height
      ));

      setHoveredRectId(hovered ? hovered.id : null);
      return;
    }

    const newRect = {
      x: Math.min(startRef.current.x, cx),
      y: Math.min(startRef.current.y, cy),
      width: Math.abs(cx - startRef.current.x),
      height: Math.abs(cy - startRef.current.y),
    };
    setDraftRect(newRect);
    onUpdate?.(newRect);
  };

  const handleMouseUp = () => {
    if (!isDrawing || !draftRect) {
      setIsDrawing(false);
      return;
    }

    if (draftRect.width < 2 || draftRect.height < 2) {
      setDraftRect(null);
      setIsDrawing(false);
      return;
    }

    setRects((prev) => {
      const nextRect: StoredRect = { ...draftRect, id: nextIdRef.current };
      nextIdRef.current += 1;
      const next = [...prev, nextRect];
      onRectsChange?.(next.map(({ id: _id, ...rest }) => rest));
      return next;
    });
    onRectFinalized?.(draftRect);
    setIsDrawing(false);
    setDraftRect(null);
  };

  const handleDeleteRect = (id: number) => {
    setRects((prev) => {
      const next = prev.filter((rect) => rect.id !== id);
      const plainRects = next.map(({ id: _id, ...rest }) => rest);
      onRectsChange?.(plainRects);
      onUpdate?.(plainRects.length > 0 ? plainRects[plainRects.length - 1] : null);
      return next;
    });

    if (hoveredRectId === id) {
      setHoveredRectId(null);
    }
  };

  useEffect(() => {
    setRects([]);
    setDraftRect(null);
    setHoveredRectId(null);
    nextIdRef.current = 1;
    onRectsChange?.([]);
    onUpdate?.(null);
  }, [clearSignal]);

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => setHoveredRectId(null)}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        cursor: active ? 'crosshair' : 'default',
        userSelect: 'none',
      }}
    >
      {rects.map((rect) => (
        <React.Fragment key={`rect-fragment-${rect.id}`}>
          <div
            style={{
              position: 'absolute',
              left: rect.x,
              top: rect.y,
              width: rect.width,
              height: rect.height,
              border: '2px solid #4f8ef7',
              backgroundColor: 'rgba(79, 142, 247, 0.1)',
              boxSizing: 'border-box',
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            {guideRatios.map((ratio) => (
              <div
                key={`v-${ratio}`}
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${ratio * 100}%`,
                  width: 1,
                  backgroundColor: 'rgba(79, 142, 247, 0.5)',
                }}
              />
            ))}
            {guideRatios.map((ratio) => (
              <div
                key={`h-${ratio}`}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${ratio * 100}%`,
                  height: 1,
                  backgroundColor: 'rgba(79, 142, 247, 0.5)',
                }}
              />
            ))}
          </div>
          <button
            onMouseDown={(e) => {
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteRect(rect.id);
            }}
            title="Delete measurement"
            style={{
              position: 'absolute',
              left: rect.x + rect.width - 10,
              top: rect.y - 10,
              width: 20,
              height: 20,
              border: 'none',
              borderRadius: 10,
              background: '#e74c3c',
              color: '#fff',
              fontSize: 11,
              cursor: 'pointer',
              display: active && hoveredRectId === rect.id ? 'flex' : 'none',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
              zIndex: 3,
            }}
          >
            🗑
          </button>
          {rect.width > 40 && rect.height > 20 && (
            <div
              style={{
                position: 'absolute',
                left: rect.x + rect.width / 2,
                top: rect.y + rect.height / 2,
                transform: 'translate(-50%, -50%)',
                backgroundColor: '#4f8ef7',
                color: '#fff',
                padding: '2px 6px',
                borderRadius: 4,
                fontSize: 12,
                fontWeight: 'bold',
                pointerEvents: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              {Math.round(rect.width)} x {Math.round(rect.height)}
            </div>
          )}
        </React.Fragment>
      ))}

      {draftRect && (
        <>
          <div
            style={{
              position: 'absolute',
              left: draftRect.x,
              top: draftRect.y,
              width: draftRect.width,
              height: draftRect.height,
              border: '2px solid #4f8ef7',
              backgroundColor: 'rgba(79, 142, 247, 0.1)',
              boxSizing: 'border-box',
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            {guideRatios.map((ratio) => (
              <div
                key={`draft-v-${ratio}`}
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${ratio * 100}%`,
                  width: 1,
                  backgroundColor: 'rgba(79, 142, 247, 0.5)',
                }}
              />
            ))}
            {guideRatios.map((ratio) => (
              <div
                key={`draft-h-${ratio}`}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${ratio * 100}%`,
                  height: 1,
                  backgroundColor: 'rgba(79, 142, 247, 0.5)',
                }}
              />
            ))}
          </div>
          {draftRect.width > 40 && draftRect.height > 20 && (
            <div
              style={{
                position: 'absolute',
                left: draftRect.x + draftRect.width / 2,
                top: draftRect.y + draftRect.height / 2,
                transform: 'translate(-50%, -50%)',
                backgroundColor: '#4f8ef7',
                color: '#fff',
                padding: '2px 6px',
                borderRadius: 4,
                fontSize: 12,
                fontWeight: 'bold',
                pointerEvents: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              {Math.round(draftRect.width)} x {Math.round(draftRect.height)}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Rectangle;