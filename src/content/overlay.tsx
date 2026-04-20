import React, { useState, useEffect } from 'react';
import { Rectangle } from '../components/Rectangle';
import { MeasurementDisplay } from '../components/MeasurementDisplay';

const Overlay: React.FC = () => {
    const [rect, setRect] = useState<DOMRect | null>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);

    const handleMouseDown = (e: MouseEvent) => {
        setIsDrawing(true);
        setStartPoint({ x: e.clientX, y: e.clientY });
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (!isDrawing || !startPoint) return;
        const width = e.clientX - startPoint.x;
        const height = e.clientY - startPoint.y;
        setRect(new DOMRect(startPoint.x, startPoint.y, width, height));
    };

    const handleMouseUp = () => {
        setIsDrawing(false);
        setStartPoint(null);
    };

    useEffect(() => {
        window.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);

        return () => {
            window.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDrawing, startPoint]);

    return (
        <div>
            {rect && <Rectangle rect={rect} />}
            {rect && <MeasurementDisplay width={rect.width} height={rect.height} />}
        </div>
    );
};

export default Overlay;